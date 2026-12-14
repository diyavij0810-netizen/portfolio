import { motionValue } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { clamp01, progress } from './engine'
import { BOUNDS, SCENES } from './scenes'

/** 0..1 share of clips that can play — read by the loader. */
export const mediaReady = motionValue(0)

const FADE = 0.012 // cross-fade length, as a fraction of the whole scroll

export default function Stage() {
  const vids = useRef<(HTMLVideoElement | null)[]>([])
  const shown = useRef<number[]>(SCENES.map(() => 0))

  useEffect(() => {
    // loader readiness
    let ready = 0
    const withClip = vids.current.filter(Boolean) as HTMLVideoElement[]
    const unique = new Set<string>()
    const onReady = (v: HTMLVideoElement) => {
      if (unique.has(v.dataset.key!)) return
      unique.add(v.dataset.key!)
      ready++
      mediaReady.set(ready / withClip.length)
    }
    const cleanups = withClip.map((v) => {
      const h = () => onReady(v)
      if (v.readyState >= 3) h()
      v.addEventListener('canplaythrough', h)
      v.addEventListener('loadeddata', h)
      return () => {
        v.removeEventListener('canplaythrough', h)
        v.removeEventListener('loadeddata', h)
      }
    })

    // iOS needs a user-gesture play() before seeking works
    const prime = () =>
      withClip.forEach((v) => {
        v.play()
          .then(() => v.pause())
          .catch(() => {})
      })
    window.addEventListener('story:enter', prime)

    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const p = progress.get()
      SCENES.forEach((s, i) => {
        const v = vids.current[i]
        if (!v || !s.clip) return
        const [a, b] = BOUNDS[i]
        const visible = p >= a - FADE * 0.5 && p <= b + FADE
        const op = i === 0 ? (p <= b + FADE ? 1 : 0) : visible ? clamp01((p - a) / FADE) : 0
        v.style.opacity = op.toFixed(3)
        v.style.visibility = op <= 0.001 ? 'hidden' : 'visible'
        if (op <= 0.001) return

        const local = clamp01((p - a) / (b - a))
        if (s.shift) {
          const x = s.shift.x[0] + (s.shift.x[1] - s.shift.x[0]) * local
          const sc = s.shift.scale[0] + (s.shift.scale[1] - s.shift.scale[0]) * local
          v.style.transform = `translate3d(${x}%,0,0) scale(${sc})`
        }
        const dur = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 4
        const [r0, r1] = s.range ?? [0, 1]
        const breathe = Math.sin(now / 900 + i) * 0.045
        const target = Math.min(dur - 0.05, Math.max(0, (r0 + (r1 - r0) * local) * dur + breathe))
        shown.current[i] += (target - shown.current[i]) * Math.min(1, dt * 7)
        if (!v.seeking && Math.abs(v.currentTime - shown.current[i]) > 1 / 40) {
          try {
            v.currentTime = shown.current[i]
          } catch {
            /* not seekable yet */
          }
        }
      })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      cleanups.forEach((c) => c())
      window.removeEventListener('story:enter', prime)
    }
  }, [])

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-black" aria-hidden="true">
      {SCENES.map((s, i) =>
        s.clip ? (
          <video
            key={s.key}
            ref={(el) => {
              vids.current[i] = el
            }}
            data-key={s.clip}
            className="absolute inset-0 h-full w-full object-cover will-change-transform"
            style={{ opacity: i === 0 ? 1 : 0, zIndex: i, filter: s.dim ? `brightness(${s.dim})` : undefined }}
            src={`/media/${s.clip}.mp4`}
            poster={`/media/${s.clip}.jpg`}
            muted
            playsInline
            preload="auto"
          />
        ) : null,
      )}
      {/* vignette + grain over every clip */}
      <div className="absolute inset-0 z-[40] pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.75)_100%)]" />
    </div>
  )
}
