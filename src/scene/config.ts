// ---------------------------------------------------------------------------
// Scroll-driven character scene — everything tunable lives here.
//
// SWAPPING THE CHARACTER: drop the final GLB at public/models/character.glb
// (or change MODEL_URL), then map its animation clip names in CLIPS below.
// The model is auto-scaled to MODEL_HEIGHT world units with its feet at y=0,
// so any rig of any size frames the same way.
// ---------------------------------------------------------------------------

export const MODEL_URL = '/models/character.glb'
export const MODEL_HEIGHT = 3.2

// Logical clip -> clip name inside the GLB. Placeholder (RobotExpressive, CC0)
// ships Idle / Yes / Wave / Walking / ThumbsUp among others.
export const CLIPS = {
  idle: 'Idle',
  nod: 'Yes',
  wave: 'Wave',
} as const
export type ClipKey = keyof typeof CLIPS

export const ACCENT = '#b4ff39'

export type Vec3 = [number, number, number]

export type Keyframe = {
  /** id of the section element this pose is anchored to */
  section: string
  camera: Vec3
  lookAt: Vec3
  /** character root position (x, y, z) */
  model: Vec3
  /** character yaw in radians */
  rotY: number
  clip: ClipKey
  /** 0..2 emissive strength of the glow parts + chamber rings */
  glow: number
  /** 0..1 opacity of the whole 3D layer */
  opacity: number
  /** chamber ring rotation (radians) */
  rings: number
}

// Poses are hit exactly when the anchored section's top reaches the top of
// the viewport; everything in between is interpolated and then damped.
export const KEYFRAMES: Keyframe[] = [
  {
    section: 'home',
    camera: [0, 1.7, 8.4],
    lookAt: [0, 1.6, 0],
    model: [0, 0, 0],
    rotY: 0,
    clip: 'idle',
    glow: 1,
    opacity: 1,
    rings: 0,
  },
  {
    section: 'manifesto',
    camera: [0.2, 1.9, 7.0],
    lookAt: [0.2, 1.7, 0],
    model: [1.75, 0, 0],
    rotY: -0.45,
    clip: 'idle',
    glow: 1.6,
    opacity: 1,
    rings: Math.PI * 0.35,
  },
  {
    section: 'about',
    camera: [0.3, 1.8, 8.2],
    lookAt: [0.3, 1.6, 0],
    model: [2.5, 0, -0.4],
    rotY: -0.7,
    clip: 'nod',
    glow: 1.2,
    opacity: 0.85,
    rings: Math.PI * 0.7,
  },
  {
    section: 'stack',
    camera: [0.3, 1.8, 7.5],
    lookAt: [0.3, 1.6, 0],
    model: [2.4, 0, -0.6],
    rotY: -0.9,
    clip: 'idle',
    glow: 0.6,
    opacity: 0,
    rings: Math.PI,
  },
  {
    section: 'where',
    camera: [0.2, 1.8, 8.2],
    lookAt: [0.2, 1.7, 0],
    model: [2.2, 0, 0],
    rotY: -0.35,
    clip: 'wave',
    glow: 1.2,
    opacity: 0,
    rings: Math.PI * 1.6,
  },
  {
    section: 'contact',
    camera: [0.2, 1.8, 8.2],
    lookAt: [0.2, 1.7, 0],
    model: [2.2, 0, 0],
    rotY: -0.35,
    clip: 'wave',
    glow: 1.6,
    opacity: 1,
    rings: Math.PI * 2,
  },
]
