import { motionValue, useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion'
import Lenis from 'lenis'
import { useEffect, useRef, useState } from 'react'
import { BOUNDS, SCENES } from './scenes'

/** Global scroll progress 0..1 and raw scroll px — read by every beat & HUD. */
export const progress = motionValue(0)
export const scrollPx = motionValue(0)
export const scrollMax = motionValue(1)

let lenis: Lenis | null = null

export function startEngine() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  lenis = reduce ? null : new Lenis({ lerp: 0.085, wheelMultiplier: 0.85, touchMultiplier: 1.4 })
  let raf = 0
  const tick = (t: number) => {
    lenis?.raf(t)
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const y = window.scrollY
    if (scrollPx.get() !== y) scrollPx.set(y)
    if (scrollMax.get() !== max) scrollMax.set(max)
    const p = Math.min(1, Math.max(0, y / max))
    if (progress.get() !== p) progress.set(p)
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
  return () => {
    cancelAnimationFrame(raf)
    lenis?.destroy()
    lenis = null
  }
}

export const lockScroll = (locked: boolean) => {
  if (locked) lenis?.stop()
  else lenis?.start()
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

/** Scroll to the start of a scene (plus an optional local offset 0..1). */
export function goToScene(index: number, local = 0.02) {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  const [a, b] = BOUNDS[index]
  const y = (a + (b - a) * local) * max
  if (lenis) lenis.scrollTo(y, { duration: 2.2 })
  else window.scrollTo({ top: y })
}

export const sceneAt = (p: number) => {
  for (let i = BOUNDS.length - 1; i >= 0; i--) if (p >= BOUNDS[i][0]) return i
  return 0
}

/** Index of the scene currently on stage (re-renders only on change). */
export function useSceneIndex() {
  const [i, setI] = useState(() => sceneAt(progress.get()))
  useMotionValueEvent(progress, 'change', (p) => {
    const n = sceneAt(p)
    setI((prev) => (prev === n ? prev : n))
  })
  return i
}

/** Unclamped local progress of a scene: <0 before, 0..1 during, >1 after. */
export function useLocal(key: string): MotionValue<number> {
  const i = SCENES.findIndex((s) => s.key === key)
  const [a, b] = BOUNDS[i]
  return useTransform(progress, (p) => (p - a) / (b - a))
}

/** Keeps a DOM node's text in sync with a motion value, without re-rendering. */
export function useMotionText<T>(mv: MotionValue<T>, format: (v: T) => string) {
  const ref = useRef<HTMLSpanElement>(null)
  const fmt = useRef(format)
  fmt.current = format
  useEffect(() => {
    const set = (v: T) => {
      if (ref.current) ref.current.textContent = fmt.current(v)
    }
    set(mv.get())
    return mv.on('change', set)
  }, [mv])
  return ref
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
/** 0..1 ramp of v between a and b */
export const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a))
/** fades in over [a,b] and out over [c,d] */
export const window4 = (v: number, a: number, b: number, c: number, d: number) => Math.min(ramp(v, a, b), 1 - ramp(v, c, d))
