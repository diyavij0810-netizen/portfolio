// One pinned 3D stage; each scene owns a slice of the scroll (its `vh` length).
// Order, levels and elevations follow screenagers.io (see docs/reference-flow.md).

export type Level = { id: string; name: string; elev: number; tag: string }

export const LEVELS = {
  home: { id: '01', name: 'Home', elev: 25.0, tag: 'RF' },
  about: { id: '02', name: 'About', elev: 25.0, tag: 'RF' },
  dome: { id: '03', name: 'Dome', elev: 0.0, tag: 'FL' },
  works: { id: '04', name: 'Selected works', elev: 9.0, tag: 'GR' },
  services: { id: '05', name: 'Services', elev: 14.0, tag: 'L02' },
  team: { id: '06', name: 'Experience', elev: 19.6, tag: 'L01' },
} satisfies Record<string, Level>

export type SceneDef = { key: string; level: Level; vh: number }

export const SCENES: SceneDef[] = [
  { key: 'hero', level: LEVELS.home, vh: 150 },
  { key: 'manifestoA', level: LEVELS.home, vh: 150 },
  { key: 'manifestoB', level: LEVELS.home, vh: 150 },
  { key: 'reveal', level: LEVELS.home, vh: 110 },
  { key: 'collab', level: LEVELS.home, vh: 180 },
  { key: 'about', level: LEVELS.about, vh: 180 },
  { key: 'dome', level: LEVELS.dome, vh: 150 },
  { key: 'works', level: LEVELS.works, vh: 340 },
  { key: 'services', level: LEVELS.services, vh: 260 },
  { key: 'team', level: LEVELS.team, vh: 300 },
]

export const TOTAL_VH = SCENES.reduce((s, x) => s + x.vh, 0)

/** [start, end] of each scene as a fraction of the total scroll. */
export const BOUNDS: [number, number][] = (() => {
  let acc = 0
  const scrollable = TOTAL_VH - 100
  return SCENES.map((s) => {
    const a = acc / scrollable
    acc += s.vh
    return [a, Math.min(1, acc / scrollable)] as [number, number]
  })
})()

export const sceneIndex = (key: string) => SCENES.findIndex((s) => s.key === key)
