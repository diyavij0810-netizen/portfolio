import { motion, useTransform, type MotionValue } from 'framer-motion'
import type { CSSProperties, ReactNode } from 'react'
import { ramp } from './engine'

/** "—— INDEX // MANIFESTO" */
export function IndexLabel({ name, className = '' }: { name: string; className?: string }) {
  return (
    <p className={`flex items-center gap-3 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.25em] ${className}`}>
      <span className="h-px w-8 bg-accent/80" />
      <span className="text-accent">Index</span>
      <span className="text-muted">// {name}</span>
    </p>
  )
}

/** Lime corner brackets around children (loader / CTA / reticle style). */
export function Brackets({ children, className = '', size = 8 }: { children?: ReactNode; className?: string; size?: number }) {
  const s = { width: size, height: size } as CSSProperties
  return (
    <span className={`relative inline-flex ${className}`}>
      <span className="absolute left-0 top-0 border-l border-t border-accent" style={s} />
      <span className="absolute right-0 top-0 border-r border-t border-accent" style={s} />
      <span className="absolute left-0 bottom-0 border-l border-b border-accent" style={s} />
      <span className="absolute right-0 bottom-0 border-r border-b border-accent" style={s} />
      {children}
    </span>
  )
}

/** Visibility of a beat: fades in over [a,b] and out over [c,d] of local progress. */
export function useBeatOpacity(local: MotionValue<number>, a: number, b: number, c: number, d: number) {
  const opacity = useTransform(local, (v) => Math.min(ramp(v, a, b), 1 - ramp(v, c, d)))
  const visibility = useTransform(opacity, (o) => (o <= 0.001 ? 'hidden' : 'visible'))
  return { opacity, visibility }
}

/**
 * One line of a manifesto block: blurs/slides in at [inA,inB] and blurs out
 * at [outA,outB] of the beat's local progress.
 */
export function RevealLine({
  local,
  inAt,
  outAt = 0.84,
  from = -24,
  className,
  children,
}: {
  local: MotionValue<number>
  inAt: number
  outAt?: number
  from?: number
  className?: string
  children: ReactNode
}) {
  const t = useTransform(local, (v) => ramp(v, inAt, inAt + 0.12))
  const o = useTransform(local, (v) => ramp(v, outAt, outAt + 0.1))
  const opacity = useTransform([t, o], ([a, b]: number[]) => a * (1 - b))
  const x = useTransform(t, (a) => (1 - a) * from)
  const filter = useTransform([t, o], ([a, b]: number[]) => `blur(${((1 - a) * 10 + b * 12).toFixed(1)}px)`)
  return (
    <motion.span className={`block ${className ?? ''}`} style={{ opacity, x, filter }}>
      {children}
    </motion.span>
  )
}
