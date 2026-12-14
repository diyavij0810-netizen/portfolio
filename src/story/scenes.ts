// The whole site is one pinned stage. Each scene owns a slice of the scroll
// (its `vh` length) and, optionally, a Flow clip that is scrubbed by it.
// Order and levels follow docs/reference-flow.md.

export type Clip = 'pushin' | 'headturn' | 'turntable' | 'rings' | 'poweron' | 'nod' | 'wave' | 'idle'

export type Level = { id: string; name: string; elev: number; tag: string }

export const LEVELS = {
  home: { id: '01', name: 'Home', elev: 25.0, tag: 'RF' },
  about: { id: '02', name: 'About', elev: 25.0, tag: 'RF' },
  dome: { id: '03', name: 'Dome', elev: 0.0, tag: 'FL' },
  works: { id: '04', name: 'Selected works', elev: 9.0, tag: 'GR' },
  caps: { id: '05', name: 'Capabilities', elev: 14.0, tag: 'L02' },
  exp: { id: '06', name: 'Experience', elev: 19.6, tag: 'L01' },
} satisfies Record<string, Level>

export type SceneDef = {
  key: string
  label: string // shown as "NEXT // <label>"
  level: Level
  vh: number
  clip?: Clip
  /** portion of the clip [from, to] (0..1 of its duration) scrubbed across the scene */
  range?: [number, number]
  /** css transform for the clip at local 0 and 1 (interpolated) */
  shift?: { x: [number, number]; scale: [number, number] }
  dim?: number
}

export const SCENES: SceneDef[] = [
  { key: 'hero', label: 'Home', level: LEVELS.home, vh: 170, clip: 'pushin', range: [0, 0.86], shift: { x: [0, 0], scale: [1, 1.04] } },
  { key: 'manifestoA', label: 'Manifesto', level: LEVELS.home, vh: 170, clip: 'headturn', range: [0.02, 0.98], shift: { x: [17, 15], scale: [1.08, 1.12] } },
  { key: 'manifestoB', label: 'Manifesto', level: LEVELS.home, vh: 170, clip: 'turntable', range: [0.06, 0.62], shift: { x: [-18, -20], scale: [1.08, 1.14] } },
  { key: 'collab', label: 'Collaborations', level: LEVELS.home, vh: 190, clip: 'rings', range: [0, 1], shift: { x: [0, 0], scale: [1.45, 1.0] }, dim: 0.75 },
  { key: 'about', label: 'About', level: LEVELS.about, vh: 160, clip: 'poweron', range: [0, 1], shift: { x: [0, 0], scale: [1.18, 1.05] } },
  { key: 'dome', label: 'Dome', level: LEVELS.dome, vh: 170, clip: 'rings', range: [1, 0.35], shift: { x: [0, 0], scale: [1.0, 1.25] }, dim: 0.55 },
  { key: 'works', label: 'Selected works', level: LEVELS.works, vh: 330 },
  { key: 'caps', label: 'Capabilities', level: LEVELS.caps, vh: 260, clip: 'nod', range: [0, 1], shift: { x: [-22, -22], scale: [1.15, 1.15] } },
  { key: 'exp', label: 'Experience', level: LEVELS.exp, vh: 330 },
]

export const TOTAL_VH = SCENES.reduce((s, x) => s + x.vh, 0)

/** [start, end] of each scene as a fraction of the total scroll. */
export const BOUNDS: [number, number][] = (() => {
  let acc = 0
  // the last viewport of scroll is not scrollable, so spread over TOTAL_VH - 100
  const scrollable = TOTAL_VH - 100
  return SCENES.map((s) => {
    const a = acc / scrollable
    acc += s.vh
    const b = Math.min(1, acc / scrollable)
    return [a, b] as [number, number]
  })
})()

export const sceneIndex = (key: string) => SCENES.findIndex((s) => s.key === key)
