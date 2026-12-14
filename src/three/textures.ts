import * as THREE from 'three'

const ACCENT = '#b4ff39'

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

function tex(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

// --- small value-noise for the topographic panels -------------------------
function makeNoise(seed: number) {
  const p = new Uint8Array(512)
  let s = seed * 9301 + 49297
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  const perm = Array.from({ length: 256 }, (_, i) => i).sort(() => rnd() - 0.5)
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255]
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
  const grad = (h: number, x: number, y: number) => ((h & 1) ? -x : x) + ((h & 2) ? -y : y)
  return (x: number, y: number) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255
    x -= Math.floor(x); y -= Math.floor(y)
    const u = fade(x), v = fade(y)
    const a = p[X] + Y, b = p[X + 1] + Y
    const l1 = grad(p[a], x, y) * (1 - u) + grad(p[b], x - 1, y) * u
    const l2 = grad(p[a + 1], x, y - 1) * (1 - u) + grad(p[b + 1], x - 1, y - 1) * u
    return l1 * (1 - v) + l2 * v
  }
}

/** Glowing contour-map panel (emissive). */
export function topoTexture(seed: number) {
  const W = 512, H = 256
  const [c, g] = canvas(W, H)
  const n = makeNoise(seed)
  const img = g.createImageData(W, H)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const v = n(x / 90, y / 90) * 0.8 + n(x / 40, y / 40) * 0.3
      const k = v * 9
      const f = Math.abs(k - Math.round(k))
      const line = f < 0.07 ? 1 - f / 0.07 : 0
      const i = (y * W + x) * 4
      const teal = Math.round(k) % 3 === 0
      img.data[i] = line * (teal ? 40 : 150)
      img.data[i + 1] = line * (teal ? 220 : 255)
      img.data[i + 2] = line * (teal ? 170 : 60)
      img.data[i + 3] = 255
    }
  }
  g.putImageData(img, 0, 0)
  g.strokeStyle = 'rgba(180,255,57,0.25)'
  g.lineWidth = 3
  g.strokeRect(2, 2, W - 4, H - 4)
  return tex(c)
}

/** One project screen for the Selected Works ring. */
export function workCardTexture(i: number, title: string, type: string, stat: string, hue: string) {
  const W = 1024, H = 576
  const [c, g] = canvas(W, H)
  const bg = g.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#17181c')
  bg.addColorStop(1, '#09090b')
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)
  const glow = g.createRadialGradient(W * 0.7, H * 0.35, 10, W * 0.7, H * 0.35, W * 0.7)
  glow.addColorStop(0, hue + 'aa')
  glow.addColorStop(1, 'transparent')
  g.fillStyle = glow
  g.fillRect(0, 0, W, H)
  // outlined giant title
  g.font = '900 170px Unbounded, Arial Black, sans-serif'
  g.strokeStyle = 'rgba(255,255,255,0.16)'
  g.lineWidth = 2
  g.strokeText(title.toUpperCase(), 40, 220)
  // scanlines
  g.fillStyle = 'rgba(255,255,255,0.035)'
  for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1)
  g.fillStyle = 'rgba(255,255,255,0.85)'
  g.font = '500 26px "JetBrains Mono", monospace'
  g.fillText(String(i + 1).padStart(2, '0'), 36, 52)
  // stat chip
  g.font = '700 24px "JetBrains Mono", monospace'
  const sw = g.measureText(stat.toUpperCase()).width + 28
  g.fillStyle = hue
  g.fillRect(W - sw - 36, 26, sw, 40)
  g.fillStyle = '#000'
  g.fillText(stat.toUpperCase(), W - sw - 22, 55)
  // title + type
  g.fillStyle = '#ffffff'
  g.font = '900 64px Unbounded, Arial Black, sans-serif'
  g.fillText(title.toUpperCase(), 36, H - 92)
  g.fillStyle = 'rgba(255,255,255,0.7)'
  g.font = '500 24px "JetBrains Mono", monospace'
  g.fillText(type.toUpperCase(), 38, H - 46)
  return tex(c)
}

/** "SELECTED WORKS — 05 // 2023—2026" ribbon, tiles horizontally. */
export function ribbonTexture(label: string, meta: [string, string]) {
  const W = 2048, H = 160
  const [c, g] = canvas(W, H)
  g.fillStyle = '#050505'
  g.fillRect(0, 0, W, H)
  g.fillStyle = 'rgba(180,255,57,0.35)'
  g.fillRect(0, 6, W, 2)
  g.fillRect(0, H - 8, W, 2)
  for (let x = 0; x < W; x += 16) g.fillRect(x, H - 18, 1, x % 80 === 0 ? 10 : 5)
  g.font = '900 96px Unbounded, Arial Black, sans-serif'
  g.fillStyle = ACCENT
  const txt = `${label.toUpperCase()} — `
  const tw = g.measureText(txt).width
  g.fillText(txt, 30, 118)
  g.font = '500 26px "JetBrains Mono", monospace'
  g.fillText(meta[0], 50 + tw, 76)
  g.fillText(meta[1], 50 + tw, 112)
  g.fillRect(50 + tw + 300, 34, 24, 92)
  const t = tex(c)
  t.wrapS = THREE.RepeatWrapping
  return t
}

/** Banded gas-giant for the view through the dome iris. */
export function planetTexture() {
  const W = 1024, H = 512
  const [c, g] = canvas(W, H)
  const n = makeNoise(7)
  const img = g.createImageData(W, H)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const v = n(x / 160, y / 26) * 0.6 + n(x / 50, y / 10) * 0.25 + Math.sin(y / 14) * 0.3
      const t = (v + 1) / 2
      const i = (y * W + x) * 4
      img.data[i] = 90 + t * 150
      img.data[i + 1] = 50 + t * 70
      img.data[i + 2] = 150 + t * 100
      img.data[i + 3] = 255
    }
  }
  g.putImageData(img, 0, 0)
  return tex(c)
}

/** Hologram globe dots — returns positions on a sphere (fibonacci lattice). */
export function globePoints(n: number, r: number) {
  const pts: number[] = []
  const noise = makeNoise(3)
  const ga = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const rad = Math.sqrt(1 - y * y)
    const th = ga * i
    const x = Math.cos(th) * rad, z = Math.sin(th) * rad
    // fake continents: keep points where noise is high
    if (noise(x * 2.2 + 5, y * 2.2 + z * 1.7) > 0.05) pts.push(x * r, y * r, z * r)
  }
  return new Float32Array(pts)
}
