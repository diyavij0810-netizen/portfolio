import { KEYFRAMES, type ClipKey, type Keyframe, type Vec3 } from './config'

export type Pose = Omit<Keyframe, 'section' | 'clip'> & { clip: ClipKey }

const smooth = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]

/**
 * Scroll offset (px) at which each keyframe is hit: the anchored section's
 * top, clamped to the max scroll so end-of-page sections are still reachable.
 * Missing sections fall back to the previous anchor.
 */
export function measureAnchors(): number[] {
  const max = document.documentElement.scrollHeight - window.innerHeight
  let prev = 0
  return KEYFRAMES.map((k) => {
    const el = document.getElementById(k.section)
    const top = el ? el.getBoundingClientRect().top + window.scrollY : prev
    prev = Math.max(prev, Math.min(top, max))
    return prev
  })
}

export function samplePose(scrollY: number, anchors: number[]): Pose {
  const last = KEYFRAMES.length - 1
  if (scrollY <= anchors[0]) return { ...KEYFRAMES[0] }
  if (scrollY >= anchors[last]) return { ...KEYFRAMES[last] }

  let i = 0
  while (i < last - 1 && scrollY > anchors[i + 1]) i++
  const a = KEYFRAMES[i]
  const b = KEYFRAMES[i + 1]
  const span = anchors[i + 1] - anchors[i]
  const raw = span > 0 ? (scrollY - anchors[i]) / span : 1
  const t = smooth(Math.min(1, Math.max(0, raw)))

  return {
    camera: lerp3(a.camera, b.camera, t),
    lookAt: lerp3(a.lookAt, b.lookAt, t),
    model: lerp3(a.model, b.model, t),
    rotY: lerp(a.rotY, b.rotY, t),
    glow: lerp(a.glow, b.glow, t),
    opacity: lerp(a.opacity, b.opacity, t),
    rings: lerp(a.rings, b.rings, t),
    clip: raw < 0.5 ? a.clip : b.clip,
  }
}
