import { motionValue } from 'framer-motion'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { shotAt } from '../three/director'
import { loadRobots } from '../three/Robots'
import { buildWorld } from '../three/World'
import { progress } from './engine'

/** 0..1 share of the 3D assets loaded — read by the loader. */
export const mediaReady = motionValue(0)

const damp = THREE.MathUtils.damp

export default function Stage3D() {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current!
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.9
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#030304')
    scene.fog = new THREE.FogExp2('#040405', 0.045)
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environmentIntensity = 0.12

    const camLight = new THREE.PointLight('#d6dcff', 0, 14, 1.4)
    scene.add(camLight)
    const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.05, 700)
    const world = buildWorld()
    scene.add(world.root)

    const composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.7, 0.5, 0.9)
    composer.addPass(bloom)
    composer.addPass(new OutputPass())

    // hero backdrop materials (fade with the shot)
    const ringMats: { m: THREE.Material & { opacity: number }; base: number }[] = []
    world.heroRings.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material & { opacity: number }
      if (m && !ringMats.find((r) => r.m === m)) ringMats.push({ m, base: m.opacity })
    })

    let robots: Awaited<ReturnType<typeof loadRobots>> | null = null
    loadRobots(world, (k) => mediaReady.set(Math.min(0.95, k)))
      .then((r) => {
        robots = r
        mediaReady.set(1)
      })
      .catch((e) => {
        console.error('model load failed', e)
        mediaReady.set(1)
      })

    // live (damped) state
    const first = shotAt(0).shot
    const cam = new THREE.Vector3(...first.cam)
    const look = new THREE.Vector3(...first.look)
    let fov = first.fov
    const heroPos = new THREE.Vector3()
    let heroRot = 0
    let rings = 1
    camera.position.copy(cam)
    camera.lookAt(look)

    const onResize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      renderer.setSize(w, h)
      composer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    window.addEventListener('resize', onResize)

    const clock = new THREE.Clock()
    let raf = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      if (document.hidden) return
      const dt = Math.min(0.05, clock.getDelta())
      const t = clock.elapsedTime
      const { shot } = shotAt(progress.get())

      const k = 3.6
      cam.set(damp(cam.x, shot.cam[0], k, dt), damp(cam.y, shot.cam[1], k, dt), damp(cam.z, shot.cam[2], k, dt))
      look.set(damp(look.x, shot.look[0], k, dt), damp(look.y, shot.look[1], k, dt), damp(look.z, shot.look[2], k, dt))
      fov = damp(fov, shot.fov, k, dt)
      // tiny handheld drift keeps still shots alive
      camera.position.set(cam.x + Math.sin(t * 0.31) * 0.012, cam.y + Math.sin(t * 0.43) * 0.01, cam.z)
      camera.lookAt(look)
      // shots are framed for 16:9; on portrait screens keep the same horizontal coverage (capped)
      const ref = Math.tan(((fov * Math.PI) / 180) / 2) * (16 / 9)
      const vfov = camera.aspect < 1.2 ? Math.min(78, (2 * Math.atan(ref / Math.max(camera.aspect, 0.45) * 0.62) * 180) / Math.PI) : fov
      const want = Math.max(fov, vfov)
      if (Math.abs(camera.fov - want) > 0.01) {
        camera.fov = want
        camera.updateProjectionMatrix()
      }

      camLight.intensity = damp(camLight.intensity, shot.camLight, 3, dt)
      camLight.position.set(cam.x, cam.y + 0.6, cam.z)
      rings = damp(rings, shot.rings, 4, dt)
      world.heroRings.visible = rings > 0.01
      for (const r of ringMats) r.m.opacity = r.base * rings
      world.emblem.visible = shot.emblem
      world.globe.visible = shot.emblem
      world.worksRing.visible = shot.works
      world.ribbon.visible = shot.works
      world.update(t, progress.get())

      if (robots) {
        const h = robots.hero
        heroPos.set(damp(heroPos.x, shot.hero.pos[0], 4, dt), damp(heroPos.y, shot.hero.pos[1], 4, dt), damp(heroPos.z, shot.hero.pos[2], 4, dt))
        heroRot = damp(heroRot, shot.hero.rotY, 4, dt)
        h.object.position.copy(heroPos)
        h.object.rotation.y = heroRot
        h.object.visible = shot.hero.visible
        h.play(shot.hero.clip)
        h.glow(shot.hero.glow)
        h.update(dt)
      }
      composer.render()
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      composer.dispose()
      renderer.dispose()
      pmrem.dispose()
      el.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={host} className="fixed inset-0 z-0" aria-hidden="true" />
}
