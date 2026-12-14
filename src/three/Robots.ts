import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js'
import { HANG_FEET_Y, N_ALCOVE, N_HANG, R_ALCOVE, R_HANG, TIER1_Y, type World } from './World'

export const MODEL_URL = '/models/dv01.glb'
export type Clip = 'Idle' | 'HeadTurn' | 'Nod' | 'Wave' | 'Hang'

export type Hero = {
  object: THREE.Object3D
  play: (clip: Clip) => void
  update: (dt: number) => void
  glow: (k: number) => void
}

/** Smooth shading: average normals of vertices that share a position (TRELLIS
 *  splits vertices along UV seams, which otherwise renders as hard facets). */
export function smoothNormals(geo: THREE.BufferGeometry) {
  geo.computeVertexNormals()
  const pos = geo.attributes.position as THREE.BufferAttribute
  const nor = geo.attributes.normal as THREE.BufferAttribute
  const key = (i: number) => `${Math.round(pos.getX(i) * 1e4)}_${Math.round(pos.getY(i) * 1e4)}_${Math.round(pos.getZ(i) * 1e4)}`
  const acc = new Map<string, THREE.Vector3>()
  for (let i = 0; i < pos.count; i++) {
    const k = key(i)
    const v = acc.get(k) ?? new THREE.Vector3()
    v.x += nor.getX(i); v.y += nor.getY(i); v.z += nor.getZ(i)
    acc.set(k, v)
  }
  for (let i = 0; i < pos.count; i++) {
    const v = acc.get(key(i))!.clone().normalize()
    nor.setXYZ(i, v.x, v.y, v.z)
  }
  nor.needsUpdate = true
}

/** Bake a skinned pose into a static geometry so it can be instanced cheaply. */
function bakePose(src: THREE.Object3D, clips: THREE.AnimationClip[], clipName: Clip, time: number) {
  const clone = SkeletonUtils.clone(src)
  const mixer = new THREE.AnimationMixer(clone)
  const clip = clips.find((c) => c.name === clipName)
  if (clip) mixer.clipAction(clip).play()
  mixer.setTime(time)
  clone.updateMatrixWorld(true)
  // crowds use the light LOD copy when the model ships one
  let sm: THREE.SkinnedMesh | null = null
  clone.traverse((o) => {
    const k = o as THREE.SkinnedMesh
    if (k.isSkinnedMesh && (!sm || /lod/i.test(k.name))) sm = k
  })
  const mesh = sm as unknown as THREE.SkinnedMesh
  const geo = mesh.geometry.clone()
  const pos = geo.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    mesh.getVertexPosition(i, v)
    v.applyMatrix4(mesh.matrixWorld)
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  geo.deleteAttribute('skinIndex')
  geo.deleteAttribute('skinWeight')
  smoothNormals(geo)
  geo.computeBoundingSphere()
  return { geo, material: mesh.material as THREE.MeshStandardMaterial }
}

export async function loadRobots(world: World, onProgress?: (k: number) => void) {
  const gltf = await new GLTFLoader().loadAsync(MODEL_URL, (e) => {
    if (e.total) onProgress?.(e.loaded / e.total)
  })
  const clips = gltf.animations

  // the model's own material: keep its colour map, make the glow pop
  let baseMat: THREE.MeshStandardMaterial | null = null
  gltf.scene.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.isMesh) {
      m.castShadow = false
      smoothNormals(m.geometry)
      baseMat = m.material as THREE.MeshStandardMaterial
    }
  })
  const mat = baseMat as unknown as THREE.MeshStandardMaterial
  // albedo is already charcoal armour + lime trims; tune the finish
  mat.color = new THREE.Color('#ffffff')
  mat.metalness = 0.62
  mat.roughness = 0.28
  mat.emissiveIntensity = 0.8
  mat.envMapIntensity = 1.0

  // ---- hero ----
  const heroObj = SkeletonUtils.clone(gltf.scene)
  const heroMat = mat.clone()
  heroObj.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.isMesh) {
      m.material = heroMat
      if (/lod/i.test(m.name)) m.visible = false
    }
  })
  const mixer = new THREE.AnimationMixer(heroObj)
  const actions = Object.fromEntries(clips.map((c) => [c.name, mixer.clipAction(c)])) as Record<string, THREE.AnimationAction>
  let current: Clip | null = null
  const hero: Hero = {
    object: heroObj,
    play(clip) {
      if (clip === current) return
      const next = actions[clip]
      if (!next) return
      next.reset().setEffectiveWeight(1).fadeIn(0.5).play()
      if (current) actions[current]?.fadeOut(0.5)
      current = clip
    },
    update(dt) {
      mixer.update(dt)
    },
    glow(k) {
      // director glow values were tuned for the old, sparser trims
      heroMat.emissiveIntensity = k * 0.17
    },
  }
  hero.play('Idle')
  world.root.add(heroObj)

  // ---- crowds: standing in the alcoves, hanging from the rail ----
  const stand = bakePose(gltf.scene, clips, 'Idle', 0)
  const hang = bakePose(gltf.scene, clips, 'Hang', 0)
  const crowdMat = mat.clone()
  crowdMat.emissiveIntensity = 0.45

  const standing = new THREE.InstancedMesh(stand.geo, crowdMat, N_ALCOVE)
  const m4 = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const s = new THREE.Vector3(1, 1, 1)
  for (let i = 0; i < N_ALCOVE; i++) {
    const a = world.alcoveAngle(i)
    const p = new THREE.Vector3(Math.sin(a) * R_ALCOVE, TIER1_Y, Math.cos(a) * R_ALCOVE)
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a + Math.PI) // face the centre
    standing.setMatrixAt(i, m4.compose(p, q, s))
  }
  world.root.add(standing)

  const hanging = new THREE.InstancedMesh(hang.geo, crowdMat, N_HANG)
  const hangHeads: THREE.Vector3[] = []
  for (let i = 0; i < N_HANG; i++) {
    const a = world.hangAngle(i)
    const p = new THREE.Vector3(Math.sin(a) * R_HANG, HANG_FEET_Y, Math.cos(a) * R_HANG)
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a + Math.PI)
    hanging.setMatrixAt(i, m4.compose(p, q, s))
    // head sits ~1.5 m above the feet, pitched forward toward the centre
    hangHeads.push(new THREE.Vector3(Math.sin(a) * (R_HANG - 0.28), HANG_FEET_Y + 1.48, Math.cos(a) * (R_HANG - 0.28)))
  }
  world.root.add(hanging)

  return { hero, standing, hanging, hangHeads, crowdMat }
}
