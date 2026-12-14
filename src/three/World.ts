import * as THREE from 'three'
import { works } from '../content'
import { globePoints, planetTexture, ribbonTexture, topoTexture, workCardTexture } from './textures'

export const ACCENT = new THREE.Color('#b4ff39')

// Chamber dimensions (metres). Character stands at the origin, 1.7 m tall.
export const R_WALL = 14
export const TIER1_Y = 4.6 // alcove tier floor (standing robots)
export const R_ALCOVE = 12.6
export const N_ALCOVE = 30
export const RAIL_Y = 17.6 // overhead track for the hanging line
export const R_HANG = 10.4
export const N_HANG = 26
export const HANG_FEET_Y = 12.4
export const WORKS_Y = 3.25
export const R_WORKS = 8.6
export const IRIS_Y = 27

export type World = {
  root: THREE.Group
  heroRings: THREE.Group
  emblem: THREE.Group
  globe: THREE.Points
  worksRing: THREE.Group
  ribbon: THREE.Mesh
  space: THREE.Group
  iris: THREE.Group
  alcoveAngle: (i: number) => number
  hangAngle: (i: number) => number
  worksAngle: (i: number) => number
  update: (t: number, p: number) => void
}

const dark = (c = '#17181c', metal = 0.75, rough = 0.45) =>
  new THREE.MeshStandardMaterial({ color: c, metalness: metal, roughness: rough })
const glow = (c: THREE.ColorRepresentation, i = 2) =>
  new THREE.MeshStandardMaterial({ color: '#000', emissive: c, emissiveIntensity: i, toneMapped: false })

/** Geometric "DV" monogram (own shapes, no font), extruded and centred. */
function monogramGeometry() {
  const h = 2.2
  // D: slab with a rounded right side and a counter
  const D = new THREE.Shape()
  D.moveTo(0, 0)
  D.lineTo(0.75, 0)
  D.absarc(0.75, h / 2, h / 2, -Math.PI / 2, Math.PI / 2, false)
  D.lineTo(0, h)
  D.lineTo(0, 0)
  const hole = new THREE.Path()
  hole.moveTo(0.45, 0.42)
  hole.lineTo(0.75, 0.42)
  hole.absarc(0.75, h / 2, h / 2 - 0.42, -Math.PI / 2, Math.PI / 2, false)
  hole.lineTo(0.45, h - 0.42)
  hole.lineTo(0.45, 0.42)
  D.holes.push(hole)
  // V: two slanted strokes meeting at the base
  const x0 = 2.05
  const V = new THREE.Shape()
  V.moveTo(x0, h)
  V.lineTo(x0 + 0.46, h)
  V.lineTo(x0 + 0.95, 0.55)
  V.lineTo(x0 + 1.44, h)
  V.lineTo(x0 + 1.9, h)
  V.lineTo(x0 + 1.15, 0)
  V.lineTo(x0 + 0.75, 0)
  V.lineTo(x0, h)
  const geo = new THREE.ExtrudeGeometry([D, V], { depth: 0.55, curveSegments: 24, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 })
  geo.center()
  return geo
}

export function buildWorld(): World {
  const root = new THREE.Group()
  const metal = dark()
  const metal2 = dark('#24262c', 0.8, 0.38)
  const metal3 = dark('#0d0e10', 0.6, 0.6)
  const lime = glow(ACCENT, 2.2)
  const amber = glow('#ff9d3a', 2.4)

  // ---- floor ----------------------------------------------------------------
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R_WALL, 96), dark('#0b0c0e', 0.7, 0.35))
  floor.rotation.x = -Math.PI / 2
  root.add(floor)
  for (const r of [3.2, 5.5, 8.0]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.03, 128), glow(ACCENT, 0.6))
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 0.005
    root.add(ring)
  }

  // ---- lower wall: topographic panels ----------------------------------------
  const topo = [1, 2, 3, 4].map((s) => topoTexture(s))
  const nPanels = 24
  for (let i = 0; i < nPanels; i++) {
    const a = (i / nPanels) * Math.PI * 2
    const w = (2 * Math.PI * R_WALL) / nPanels - 0.25
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, 3.2),
      new THREE.MeshStandardMaterial({ color: '#050505', emissive: '#ffffff', emissiveMap: topo[i % 4], emissiveIntensity: 0.55, toneMapped: false }),
    )
    m.position.set(Math.sin(a) * (R_WALL - 0.05), 2.1, Math.cos(a) * (R_WALL - 0.05))
    m.lookAt(0, 2.1, 0)
    root.add(m)
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.6, 0.5), metal2)
    const pa = a + Math.PI / nPanels
    pillar.position.set(Math.sin(pa) * (R_WALL - 0.2), 2.3, Math.cos(pa) * (R_WALL - 0.2))
    pillar.lookAt(0, 2.3, 0)
    root.add(pillar)
  }
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(R_WALL + 0.1, R_WALL + 0.1, 30, 96, 1, true), metal3)
  wall.material.side = THREE.BackSide
  wall.position.y = 15
  root.add(wall)

  // ---- alcove tier (standing robots go in later) -----------------------------
  const tier = new THREE.Mesh(new THREE.RingGeometry(R_ALCOVE - 1.6, R_WALL, 96), metal2)
  tier.rotation.x = -Math.PI / 2
  tier.position.y = TIER1_Y
  root.add(tier)
  const tierEdge = new THREE.Mesh(new THREE.CylinderGeometry(R_ALCOVE - 1.6, R_ALCOVE - 1.6, 0.5, 96, 1, true), metal)
  tierEdge.position.y = TIER1_Y - 0.25
  root.add(tierEdge)
  const rail = new THREE.Mesh(new THREE.TorusGeometry(R_ALCOVE - 1.4, 0.04, 6, 128), metal2)
  rail.rotation.x = Math.PI / 2
  rail.position.y = TIER1_Y + 1.05
  root.add(rail)
  const railGlow = new THREE.Mesh(new THREE.TorusGeometry(R_ALCOVE - 1.55, 0.025, 6, 128), lime)
  railGlow.rotation.x = Math.PI / 2
  railGlow.position.y = TIER1_Y - 0.02
  root.add(railGlow)
  const alcoveAngle = (i: number) => (i / N_ALCOVE) * Math.PI * 2
  for (let i = 0; i < N_ALCOVE; i++) {
    const a = alcoveAngle(i) + Math.PI / N_ALCOVE
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 0.6), metal)
    post.position.set(Math.sin(a) * (R_ALCOVE + 0.2), TIER1_Y + 1.8, Math.cos(a) * (R_ALCOVE + 0.2))
    post.lookAt(0, post.position.y, 0)
    root.add(post)
    const a2 = alcoveAngle(i)
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.05), i % 3 ? amber : lime)
    lamp.position.set(Math.sin(a2) * (R_ALCOVE + 0.3), TIER1_Y + 3.5, Math.cos(a2) * (R_ALCOVE + 0.3))
    lamp.lookAt(0, lamp.position.y, 0)
    root.add(lamp)
  }
  const lintel = new THREE.Mesh(new THREE.CylinderGeometry(R_ALCOVE + 0.5, R_ALCOVE + 0.5, 0.5, 96, 1, true), metal)
  lintel.material.side = THREE.DoubleSide
  lintel.position.y = TIER1_Y + 3.85
  root.add(lintel)

  // ---- works ring: screens + SELECTED WORKS ribbon ---------------------------
  const worksRing = new THREE.Group()
  const n = works.items.length
  const worksAngle = (i: number) => Math.PI + (i - (n - 1) / 2) * 0.62
  works.items.forEach((it, i) => {
    const a = worksAngle(i)
    const t = workCardTexture(i, it.title, it.type, it.stat, it.hue)
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.025), new THREE.MeshBasicMaterial({ map: t, color: '#c8c8c8', toneMapped: false }))
    screen.position.set(Math.sin(a) * R_WORKS, WORKS_Y, Math.cos(a) * R_WORKS)
    screen.lookAt(0, WORKS_Y, 0)
    worksRing.add(screen)
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.22, 0.08), metal3)
    frame.position.copy(screen.position).multiplyScalar(1.006)
    frame.lookAt(0, WORKS_Y, 0)
    worksRing.add(frame)
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), metal2)
    arm.position.set(Math.sin(a) * (R_WORKS + 0.1), WORKS_Y + 1.7, Math.cos(a) * (R_WORKS + 0.1))
    worksRing.add(arm)
  })
  root.add(worksRing)
  const rtex = ribbonTexture(works.ribbon, works.meta as [string, string])
  rtex.repeat.set(-6, 1) // inside of the cylinder: flip so text reads left-to-right
  const ribbon = new THREE.Mesh(
    new THREE.CylinderGeometry(R_WORKS - 0.6, R_WORKS - 0.3, 0.75, 128, 1, true),
    new THREE.MeshBasicMaterial({ map: rtex, side: THREE.BackSide, toneMapped: false, transparent: true, opacity: 0.95 }),
  )
  ribbon.position.y = 1.0
  root.add(ribbon)

  // ---- upper rail (hanging line hangs from it) -------------------------------
  const track = new THREE.Mesh(new THREE.TorusGeometry(R_HANG, 0.12, 8, 160), metal2)
  track.rotation.x = Math.PI / 2
  track.position.y = RAIL_Y
  root.add(track)
  const gallery = new THREE.Mesh(new THREE.RingGeometry(R_HANG - 1.1, R_HANG + 1.6, 128), metal)
  gallery.rotation.x = -Math.PI / 2
  gallery.position.y = HANG_FEET_Y - 1.3
  root.add(gallery)
  const galleryRail = new THREE.Mesh(new THREE.TorusGeometry(R_HANG - 1.0, 0.025, 6, 160), glow(ACCENT, 0.3))
  galleryRail.rotation.x = Math.PI / 2
  galleryRail.position.y = HANG_FEET_Y - 0.2
  root.add(galleryRail)
  const hangAngle = (i: number) => (i / N_HANG) * Math.PI * 2 + 0.06
  for (let i = 0; i < N_HANG; i++) {
    const a = hangAngle(i)
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, RAIL_Y - (HANG_FEET_Y + 1.55), 4), metal2)
    cable.position.set(Math.sin(a) * (R_HANG + 0.05), (RAIL_Y + HANG_FEET_Y + 1.55) / 2, Math.cos(a) * (R_HANG + 0.05))
    root.add(cable)
    const winch = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.35), metal)
    winch.position.set(Math.sin(a) * R_HANG, RAIL_Y - 0.25, Math.cos(a) * R_HANG)
    root.add(winch)
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.02), amber)
    led.position.set(Math.sin(a) * (R_HANG - 0.19), RAIL_Y - 0.25, Math.cos(a) * (R_HANG - 0.19))
    led.lookAt(0, led.position.y, 0)
    root.add(led)
  }

  // ---- dome: spokes converging on an iris ------------------------------------
  const iris = new THREE.Group()
  const nSpokes = 20
  for (let i = 0; i < nSpokes; i++) {
    const a = (i / nSpokes) * Math.PI * 2
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 10.5), metal2)
    const mid = new THREE.Vector3(Math.sin(a) * 9.2, 22.5, Math.cos(a) * 9.2)
    spoke.position.copy(mid)
    spoke.lookAt(Math.sin(a) * 4, IRIS_Y, Math.cos(a) * 4)
    iris.add(spoke)
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.2), i % 2 ? amber : lime)
    dash.position.copy(mid).add(new THREE.Vector3(0, -0.2, 0))
    dash.lookAt(Math.sin(a) * 4, IRIS_Y - 0.2, Math.cos(a) * 4)
    iris.add(dash)
  }
  const irisRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.35, 10, 96), metal)
  irisRing.rotation.x = Math.PI / 2
  irisRing.position.y = IRIS_Y
  iris.add(irisRing)
  const irisGlow = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.05, 6, 96), glow('#ff5533', 1.6))
  irisGlow.rotation.x = Math.PI / 2
  irisGlow.position.y = IRIS_Y - 0.3
  iris.add(irisGlow)
  // dome shell with a hole for the iris
  const shell = new THREE.Mesh(new THREE.RingGeometry(4.5, R_WALL + 0.2, 96, 1), metal3)
  shell.rotation.x = Math.PI / 2
  shell.position.y = IRIS_Y + 0.2
  iris.add(shell)
  root.add(iris)

  // ---- space beyond the iris ------------------------------------------------
  const space = new THREE.Group()
  const stars = new Float32Array(3000 * 3)
  for (let i = 0; i < 3000; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(260 + Math.random() * 80)
    if (v.y < 30) v.y = 30 + Math.random() * 200
    stars.set([v.x, v.y, v.z], i * 3)
  }
  const sg = new THREE.BufferGeometry()
  sg.setAttribute('position', new THREE.BufferAttribute(stars, 3))
  space.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#cfd6ff', size: 0.9, sizeAttenuation: true, fog: false })))
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(62, 64, 48),
    new THREE.MeshStandardMaterial({ map: planetTexture(), emissive: '#3a1d5e', emissiveIntensity: 0.4, roughness: 1, metalness: 0, fog: false }),
  )
  planet.position.set(35, 240, -50)
  planet.rotation.z = 0.4
  space.add(planet)
  const sun = new THREE.DirectionalLight('#ffd9f0', 2.2)
  sun.position.set(-80, 200, 60)
  sun.target = planet
  space.add(sun)
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(30, 0.8, 1.6), metal2)
  bridge.position.set(0, 42, -2)
  space.add(bridge)
  root.add(space)

  // ---- floor centrepiece: DV emblem + hologram globe (03 Dome) ---------------
  const emblem = new THREE.Group()
  const tg = monogramGeometry()
  const letters = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ color: '#b4ff39', emissive: '#7fbf1a', emissiveIntensity: 0.9, metalness: 0.3, roughness: 0.3 }))
  letters.position.y = 1.7
  letters.rotation.z = 0.06
  emblem.add(letters)
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 0.35, 64), metal2)
  plinth.position.y = 0.17
  emblem.add(plinth)
  const plinthGlow = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.03, 6, 96), lime)
  plinthGlow.rotation.x = Math.PI / 2
  plinthGlow.position.y = 0.36
  emblem.add(plinthGlow)
  emblem.position.set(0, 0, -1.2)
  emblem.visible = false
  root.add(emblem)
  const gpts = new THREE.BufferGeometry()
  gpts.setAttribute('position', new THREE.BufferAttribute(globePoints(5200, 1.5), 3))
  const globe = new THREE.Points(gpts, new THREE.PointsMaterial({ color: '#7ad7ff', size: 0.035, toneMapped: false, transparent: true, opacity: 0.9 }))
  globe.position.set(0, 1.6, 2.2)
  globe.visible = false
  root.add(globe)

  // ---- hero backdrop: segmented radial rings (like the loader dial) ----------
  const heroRings = new THREE.Group()
  const ringMatDim = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.022, side: THREE.DoubleSide, toneMapped: false })
  const ringMatLit = new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.85, side: THREE.DoubleSide, toneMapped: false })
  const ringEdge = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.09 })
  ;[1.6, 2.4, 3.2, 4.0, 4.8].forEach((r, ri) => {
    const count = 12 + ri * 4
    const step = (Math.PI * 2) / count
    for (let s = 0; s < count; s++) {
      const geo = new THREE.RingGeometry(r, r + 0.62, 6, 1, s * step + 0.025, step - 0.05)
      const lit = (ri * 5 + s * 7) % 13 === 0 && ri > 1
      heroRings.add(new THREE.Mesh(geo, lit ? ringMatLit : ringMatDim))
      heroRings.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), ringEdge))
    }
  })
  heroRings.position.set(0, 1.45, -3.2)
  root.add(heroRings)

  // ---- lights ---------------------------------------------------------------
  root.add(new THREE.HemisphereLight('#aab4ff', '#080808', 0.18))
  const key = new THREE.SpotLight('#dfe6ff', 38, 30, 0.45, 0.7, 1.2)
  key.position.set(3, 9, 6)
  key.target.position.set(0, 1.2, 0)
  root.add(key, key.target)
  const rim = new THREE.PointLight('#b4ff39', 18, 12, 1.5)
  rim.position.set(-2.5, 3, -2.5)
  root.add(rim)
  const fill = new THREE.PointLight('#ff9d3a', 10, 30, 1.5)
  fill.position.set(0, 12, 0)
  root.add(fill)
  const tierLight = new THREE.PointLight('#ffffff', 16, 40, 1.4)
  tierLight.position.set(0, TIER1_Y + 6, 0)
  root.add(tierLight)

  const update = (t: number) => {
    heroRings.rotation.z = t * 0.03
    globe.rotation.y = t * 0.15
    letters.position.y = 1.7 + Math.sin(t * 0.8) * 0.06
    rtex.offset.x = -t * 0.01
    irisRing.rotation.z = t * 0.05
    planet.rotation.y = t * 0.01
  }

  return { root, heroRings, emblem, globe, worksRing, ribbon, space, iris, alcoveAngle, hangAngle, worksAngle, update }
}
