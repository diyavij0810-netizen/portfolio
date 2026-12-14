import { useAnimations, useGLTF } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, type MutableRefObject, type RefObject } from 'react'
import * as THREE from 'three'
import { ACCENT, CLIPS, KEYFRAMES, MODEL_HEIGHT, MODEL_URL, type ClipKey } from './config'
import { measureAnchors, samplePose, type Pose } from './timeline'

type PoseRef = MutableRefObject<Pose>

const { damp } = THREE.MathUtils

/** Reads scroll every frame, samples the keyframe timeline and damps the
 *  shared pose toward it. Drives the camera and the layer's opacity. */
function Rig({ pose, wrapper }: { pose: PoseRef; wrapper: RefObject<HTMLDivElement | null> }) {
  const { camera } = useThree()
  const anchors = useRef<number[]>(KEYFRAMES.map(() => 0))
  const frame = useRef(0)
  const look = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    const remeasure = () => (anchors.current = measureAnchors())
    remeasure()
    const ro = new ResizeObserver(remeasure)
    ro.observe(document.body)
    return () => ro.disconnect()
  }, [])

  useFrame((_, dt) => {
    // cheap safety net for late layout shifts (fonts, images)
    if (++frame.current % 90 === 0) anchors.current = measureAnchors()

    const target = samplePose(window.scrollY, anchors.current)
    const p = pose.current
    const k = 5
    for (let i = 0; i < 3; i++) {
      p.camera[i] = damp(p.camera[i], target.camera[i], k, dt)
      p.lookAt[i] = damp(p.lookAt[i], target.lookAt[i], k, dt)
      p.model[i] = damp(p.model[i], target.model[i], k, dt)
    }
    p.rotY = damp(p.rotY, target.rotY, k, dt)
    p.glow = damp(p.glow, target.glow, k, dt)
    p.opacity = damp(p.opacity, target.opacity, 7, dt)
    p.rings = damp(p.rings, target.rings, 3, dt)
    p.clip = target.clip

    camera.position.set(p.camera[0], p.camera[1], p.camera[2])
    camera.lookAt(look.set(p.lookAt[0], p.lookAt[1], p.lookAt[2]))

    if (wrapper.current) {
      wrapper.current.style.opacity = p.opacity.toFixed(3)
      wrapper.current.style.visibility = p.opacity < 0.01 ? 'hidden' : 'visible'
    }
  })
  return null
}

function Character({ pose }: { pose: PoseRef }) {
  const { scene, animations } = useGLTF(MODEL_URL)
  const root = useRef<THREE.Group>(null)
  const { actions } = useAnimations(animations, root)
  const glowMats = useRef<THREE.MeshStandardMaterial[]>([])
  const current = useRef<ClipKey | null>(null)
  const pointer = useRef({ x: 0, y: 0 })

  // Normalise any model to MODEL_HEIGHT with its feet on y=0.
  const fit = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const s = MODEL_HEIGHT / (size.y || 1)
    return { scale: s, y: -box.min.y * s }
  }, [scene])

  // Restyle placeholder materials into the dark-chrome + accent-glow look.
  // Final asset: name glowing materials with "glow" (or "Black" here) to opt in.
  useEffect(() => {
    glowMats.current = []
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = true
      const mat = mesh.material as THREE.MeshStandardMaterial
      if (!mat || !('color' in mat)) return
      const name = mat.name.toLowerCase()
      if (name.includes('glow') || name === 'black') {
        mat.color.set('#0b0c0f')
        mat.emissive = new THREE.Color(ACCENT)
        mat.emissiveIntensity = 1
        mat.toneMapped = false
        glowMats.current.push(mat)
      } else if (name === 'main') {
        mat.color.set('#1a1c22')
        mat.metalness = 0.85
        mat.roughness = 0.28
      } else if (name === 'grey') {
        mat.color.set('#3a3d46')
        mat.metalness = 0.6
        mat.roughness = 0.45
      }
    })
  }, [scene])

  useFrame((state, dt) => {
    const p = pose.current
    // clip cross-fade
    if (p.clip !== current.current) {
      const next = actions[CLIPS[p.clip]]
      const prev = current.current ? actions[CLIPS[current.current]] : null
      if (next) {
        next.reset().setEffectiveWeight(1).fadeIn(0.45).play()
        prev?.fadeOut(0.45)
        current.current = p.clip
      }
    }
    // pointer look (subtle)
    pointer.current.x = damp(pointer.current.x, state.pointer.x, 3, dt)
    pointer.current.y = damp(pointer.current.y, state.pointer.y, 3, dt)

    if (root.current) {
      root.current.position.set(p.model[0], p.model[1], p.model[2])
      root.current.rotation.y = p.rotY + pointer.current.x * 0.25
      root.current.rotation.x = -pointer.current.y * 0.04
    }
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.2) * 0.15
    for (const m of glowMats.current) m.emissiveIntensity = p.glow * 0.75 * pulse
  })

  return (
    <group ref={root}>
      <primitive object={scene} scale={fit.scale} position={[0, fit.y, 0]} />
      {/* floor halo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[0.95, 1.0, 64]} />
        <meshBasicMaterial color={ACCENT} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Segmented radial "chamber" behind the character; rotation and accent
 *  intensity follow the scroll pose. Original geometry, procedural. */
function Chamber({ pose }: { pose: PoseRef }) {
  const outer = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  const accentMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.25, toneMapped: false, side: THREE.DoubleSide }),
    [],
  )
  const dimMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.035, side: THREE.DoubleSide }),
    [],
  )
  const edgeMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.1 }), [])
  const tickMat = useMemo(() => new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.5 }), [])

  const rings = useMemo(() => {
    const out: { geo: THREE.RingGeometry; edges: THREE.EdgesGeometry; lit: boolean; ring: number }[] = []
    const radii = [1.7, 2.25, 2.8, 3.35]
    radii.forEach((r, ri) => {
      const count = 10 + ri * 4
      const step = (Math.PI * 2) / count
      for (let s = 0; s < count; s++) {
        const geo = new THREE.RingGeometry(r, r + 0.42, 6, 1, s * step + 0.03, step - 0.06)
        const lit = (ri * 7 + s * 5) % 11 === 0
        out.push({ geo, edges: new THREE.EdgesGeometry(geo), lit, ring: ri })
      }
    })
    return out
  }, [])

  const ticks = useMemo(() => {
    const pts: number[] = []
    const n = 96
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const r1 = 3.95
      const r2 = i % 8 === 0 ? 3.7 : 3.85
      pts.push(Math.cos(a) * r1, Math.sin(a) * r1, 0, Math.cos(a) * r2, Math.sin(a) * r2, 0)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [])

  useFrame((state) => {
    const p = pose.current
    const t = state.clock.elapsedTime
    if (outer.current) outer.current.rotation.z = p.rings + t * 0.02
    if (inner.current) inner.current.rotation.z = -p.rings * 0.6 - t * 0.03
    accentMat.opacity = 0.12 + 0.18 * Math.min(1, p.glow)
  })

  return (
    <group position={[0, 1.65, -1.6]}>
      <group ref={outer}>
        <lineSegments geometry={ticks} material={tickMat} />
        {rings.filter((r) => r.ring >= 2).map((r, i) => (
          <group key={`o${i}`}>
            <mesh geometry={r.geo} material={r.lit ? accentMat : dimMat} />
            <lineSegments geometry={r.edges} material={edgeMat} />
          </group>
        ))}
      </group>
      <group ref={inner}>
        {rings.filter((r) => r.ring < 2).map((r, i) => (
          <group key={`i${i}`}>
            <mesh geometry={r.geo} material={r.lit ? accentMat : dimMat} />
            <lineSegments geometry={r.edges} material={edgeMat} />
          </group>
        ))}
      </group>
    </group>
  )
}

export default function CharacterScene() {
  const wrapper = useRef<HTMLDivElement>(null)
  const first = KEYFRAMES[0]
  const pose = useRef<Pose>({
    camera: [...first.camera],
    lookAt: [...first.lookAt],
    model: [...first.model],
    rotY: first.rotY,
    clip: first.clip,
    glow: first.glow,
    opacity: first.opacity,
    rings: first.rings,
  })

  return (
    <div ref={wrapper} className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
      <Canvas camera={{ position: first.camera, fov: 35 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
        <fog attach="fog" args={['#09090b', 7, 15]} />
        <hemisphereLight args={['#c9d1ff', '#09090b', 0.6]} />
        <directionalLight position={[3, 5, 4]} intensity={2.2} />
        <pointLight position={[-2.5, 3, -1.5]} intensity={18} color={ACCENT} distance={9} />
        <pointLight position={[2.5, 1.2, 2.5]} intensity={6} color="#ffffff" distance={8} />
        <Rig pose={pose} wrapper={wrapper} />
        <Chamber pose={pose} />
        <Suspense fallback={null}>
          <Character pose={pose} />
        </Suspense>
      </Canvas>
    </div>
  )
}

useGLTF.preload(MODEL_URL)
