import { capabilities, experience, works } from '../content'
import { BOUNDS, SCENES } from '../story/scenes'
import type { Clip } from './Robots'
import { HANG_FEET_Y, R_HANG, R_WORKS, WORKS_Y } from './World'

type V3 = [number, number, number]
export type Shot = {
  cam: V3
  look: V3
  fov: number
  hero: { pos: V3; rotY: number; visible: boolean; clip: Clip; glow: number }
  rings: number // hero backdrop opacity 0..1
  emblem: boolean
  works: boolean // screen ring + ribbon visible
  camLight: number // key light that travels with the camera
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const L3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a))

const base = (p: Partial<Shot> & Pick<Shot, 'cam' | 'look'>): Shot => ({
  fov: 35,
  hero: { pos: [0, 0, 0], rotY: 0, visible: true, clip: 'Idle', glow: 2.4 },
  rings: 0,
  emblem: false,
  works: false,
  camLight: 0,
  ...p,
})

// angle helpers for the rings (must match World.ts)
const nWorks = works.items.length
export const worksAngle = (i: number) => Math.PI + (i - (nWorks - 1) / 2) * 0.62
export const hangAngle = (i: number) => (i / 26) * Math.PI * 2 + 0.06
// which hanging figures the services / team beats lock onto
export const SERVICE_IDX = capabilities.groups.map((_, i) => 13 + i)
export const TEAM_IDX = experience.line.map((_, i) => 13 + capabilities.groups.length + i)

/** Camera aimed at hanging figure i (index into the rail), seen slightly off-axis. */
function hangShot(i: number): { cam: V3; look: V3 } {
  const a = hangAngle(i)
  const head: V3 = [Math.sin(a) * (R_HANG - 0.3), HANG_FEET_Y + 1.62, Math.cos(a) * (R_HANG - 0.3)]
  const ca = a - 0.32
  const cam: V3 = [Math.sin(ca) * (R_HANG - 4.6), HANG_FEET_Y + 1.2, Math.cos(ca) * (R_HANG - 4.6)]
  return { cam, look: head }
}

/** Step through a list of targets with travel + hold per target. */
function stepper(l: number, count: number) {
  const r = clamp01(l) * (count - 1)
  const i = Math.min(count - 2, Math.floor(r))
  const f = smooth(clamp01((r - i) / 0.6))
  return { i, f }
}

const SHOTS: Record<string, (l: number) => Shot> = {
  // 01 — Hero: bust shot between the giant words, push into the visor
  hero: (l) => {
    const t = smooth(l)
    return base({
      cam: L3([0, 1.44, 1.55], [0, 1.585, 0.62], t),
      look: L3([0, 1.36, 0], [0, 1.585, 0], t),
      rings: 1 - ramp(l, 0.55, 0.95),
      hero: { pos: [0, 0, 0], rotY: 0, visible: true, clip: 'Idle', glow: 2.4 + l * 1.5 },
    })
  },
  // Manifesto A: character on the right, turning her head
  manifestoA: (l) => {
    const t = smooth(l)
    return base({
      cam: L3([-0.95, 1.35, 3.0], [-1.05, 1.42, 3.5], t),
      look: L3([-0.85, 1.22, 0], [-0.95, 1.28, 0], t),
      hero: { pos: [0, 0, 0], rotY: lerp(0, -0.45, t), visible: true, clip: 'HeadTurn', glow: 2.4 },
    })
  },
  // Manifesto B: she turns across; camera wider, the alcove army appears behind
  manifestoB: (l) => {
    const t = smooth(l)
    return base({
      cam: L3([1.25, 1.5, 3.8], [1.6, 1.7, 4.8], t),
      look: L3([1.15, 1.32, 0], [1.45, 1.45, 0], t),
      hero: { pos: [0, 0, 0], rotY: lerp(-0.45, -2.4, t), visible: true, clip: 'Idle', glow: 2.4 },
    })
  },
  // Reveal: we end up behind her, looking past her into the chamber
  reveal: (l) => {
    const t = smooth(l)
    return base({
      cam: L3([1.6, 1.7, 4.8], [0.75, 1.75, 3.1], t),
      look: L3([1.45, 1.45, 0], [-0.4, 2.7, -12], t),
      hero: { pos: [0, 0, 0], rotY: lerp(-2.4, -Math.PI, t), visible: true, clip: 'Idle', glow: 2.4 },
    })
  },
  // Collaborations: rise up, then tilt to the dome
  collab: (l) => {
    const t = smooth(l)
    const tilt = smooth(ramp(l, 0.45, 1))
    return base({
      cam: L3([0.75, 1.75, 3.1], [0, 8.5, 5.2], t),
      look: L3([-0.4, 2.7, -12], [0, 26, -1.5], tilt),
      hero: { pos: [0, 0, 0], rotY: -Math.PI, visible: true, clip: 'Idle', glow: 2.4 },
    })
  },
  // 02 — About: look straight up through the iris; she rises into space
  about: (l) => {
    const t = smooth(l)
    const fly = smooth(ramp(l, 0.1, 0.95))
    return base({
      cam: L3([1.8, 0.7, 2.4], [1.0, 7, 1.4], t),
      look: L3([0, 30, 0], [0, 70, 0], t),
      fov: 55,
      hero: { pos: [0, lerp(1.6, 36, fly), 0], rotY: -Math.PI + fly * 4, visible: true, clip: 'Idle', glow: 3.5 },
    })
  },
  // 03 — Dome floor: emblem + hologram globe
  dome: (l) => {
    const t = smooth(l)
    return base({
      cam: L3([0, 3.1, 12.5], [3.2, 2.7, 10.2], t),
      look: L3([0, 1.9, 0], [0, 2.0, 0], t),
      emblem: true,
      hero: { pos: [0, 0, 0], rotY: 0, visible: false, clip: 'Idle', glow: 2.4 },
    })
  },
  // 04 — Selected works: turn along the ring of screens
  works: (l) => {
    const r = ramp(l, 0.06, 0.94) * (nWorks - 1)
    const i = Math.min(nWorks - 2, Math.floor(r))
    const f = smooth(clamp01((r - i) / 0.7))
    const a = lerp(worksAngle(i), worksAngle(i + 1), f)
    const camR = 3.2
    const lift = smooth(ramp(l, 0, 0.06))
    return base({
      cam: [Math.sin(a) * camR, lerp(2.2, WORKS_Y - 0.15, lift), Math.cos(a) * camR],
      look: [Math.sin(a) * R_WORKS, WORKS_Y - 0.25, Math.cos(a) * R_WORKS],
      fov: 38,
      works: true,
      hero: { pos: [0, 0, 0], rotY: 0, visible: false, clip: 'Idle', glow: 2.4 },
    })
  },
  // 05 — Services: up to the hanging line, lock on one figure per capability
  services: (l) => {
    const { i, f } = stepper(ramp(l, 0.08, 0.92), SERVICE_IDX.length)
    const a = hangShot(SERVICE_IDX[i])
    const b = hangShot(SERVICE_IDX[i + 1])
    const rise = smooth(ramp(l, 0, 0.08))
    const cam = L3(a.cam, b.cam, f)
    return base({
      cam: [cam[0], lerp(WORKS_Y, cam[1], rise), cam[2]],
      look: L3(a.look, b.look, f),
      fov: 32,
      camLight: 26,
      hero: { pos: [0, 0, 0], rotY: 0, visible: false, clip: 'Idle', glow: 2.4 },
    })
  },
  // 06 — Team/experience: keep tracking along the line; end of the line
  team: (l) => {
    const roles = ramp(l, 0.04, 0.74)
    const { i, f } = stepper(roles, TEAM_IDX.length)
    const a = hangShot(TEAM_IDX[i])
    const b = hangShot(TEAM_IDX[i + 1])
    const out = smooth(ramp(l, 0.76, 0.9))
    const cam = L3(a.cam, b.cam, f)
    const look = L3(a.look, b.look, f)
    return base({
      cam: [cam[0] * (1 - out * 0.35), cam[1] + out * 0.6, cam[2] * (1 - out * 0.35)],
      look,
      fov: lerp(32, 44, out),
      camLight: 26,
      hero: { pos: [0, 0, 0], rotY: 0, visible: false, clip: 'Idle', glow: 2.4 },
    })
  },
}

export function shotAt(p: number): { shot: Shot; scene: number; local: number } {
  let s = 0
  for (let i = BOUNDS.length - 1; i >= 0; i--)
    if (p >= BOUNDS[i][0]) {
      s = i
      break
    }
  const [a, b] = BOUNDS[s]
  const local = clamp01((p - a) / (b - a))
  return { shot: SHOTS[SCENES[s].key](local), scene: s, local }
}
