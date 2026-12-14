import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { profile } from '../content'
import { mediaReady } from './Stage3D'
import { Brackets } from './ui'

const RINGS = [
  { r: 44, n: 10 },
  { r: 60, n: 14 },
  { r: 76, n: 18 },
  { r: 92, n: 22 },
]

function arc(r: number, a0: number, a1: number) {
  return `M ${Math.cos(a0) * r} ${Math.sin(a0) * r} A ${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r}`
}

function Dial({ pct, t }: { pct: number; t: number }) {
  const needle = (t * 140) % 360
  return (
    <svg viewBox="-110 -110 220 220" className="h-[46vh] max-h-[460px] w-[46vh] max-w-[460px]" aria-hidden="true">
      {Array.from({ length: 120 }).map((_, i) => {
        const a = (i / 120) * Math.PI * 2 - Math.PI / 2
        const lit = (i / 120) * 100 <= pct
        const long = i % 10 === 0
        return (
          <line
            key={i}
            x1={Math.cos(a) * 104}
            y1={Math.sin(a) * 104}
            x2={Math.cos(a) * (long ? 98 : 101)}
            y2={Math.sin(a) * (long ? 98 : 101)}
            stroke={lit ? '#b4ff39' : 'rgba(255,255,255,0.3)'}
            strokeWidth={long ? 1 : 0.6}
          />
        )
      })}
      {RINGS.map((ring, ri) =>
        Array.from({ length: ring.n }).map((_, s) => {
          const step = (Math.PI * 2) / ring.n
          const a0 = s * step - Math.PI / 2 + 0.04
          const a1 = a0 + step - 0.08
          const seed = (ri * 37 + s * 53) % 100
          const filled = seed < pct
          const accent = filled && (ri * 7 + s * 3) % 9 === 0
          return (
            <path
              key={`${ri}-${s}`}
              d={arc(ring.r, a0, a1)}
              stroke={accent ? '#b4ff39' : filled ? `rgba(255,255,255,${0.35 + (seed % 5) * 0.12})` : 'rgba(255,255,255,0.12)'}
              strokeWidth={13}
              fill="none"
            />
          )
        }),
      )}
      {RINGS.map((ring) => (
        <circle key={ring.r} r={ring.r + 7} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={0.4} />
      ))}
      <line x1={0} y1={-104} x2={0} y2={104} stroke="rgba(255,255,255,0.15)" strokeWidth={0.4} />
      <line x1={-104} y1={0} x2={104} y2={0} stroke="rgba(255,255,255,0.15)" strokeWidth={0.4} />
      <g transform={`rotate(${needle})`}>
        <line x1={0} y1={-28} x2={0} y2={-106} stroke="#b4ff39" strokeWidth={1} />
        <circle cx={0} cy={-106} r={2.2} fill="#b4ff39" />
      </g>
      <circle r={28} fill="#050505" stroke="rgba(255,255,255,0.6)" strokeWidth={0.8} />
      <text y={6} textAnchor="middle" fontFamily="var(--font-display)" fontWeight={900} fontSize={17} fill="none" stroke="#e4e4e7" strokeWidth={0.7}>
        {profile.monogram}
      </text>
    </svg>
  )
}

export default function Loader({ onEnter }: { onEnter: () => void }) {
  const [pct, setPct] = useState(0)
  const [t, setT] = useState(0)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const secs = (now - t0) / 1000
      setT(secs)
      const timeCap = Math.min(100, secs * 42) // never faster than ~2.4s
      const media = 25 + mediaReady.get() * 75
      const forced = secs > 10 ? 100 : 0 // never block on a slow network
      setPct((p) => Math.max(p, Math.min(timeCap, Math.max(media, forced))))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const done = pct >= 100
  const enter = () => {
    setGone(true)
    onEnter()
  }

  return (
    <AnimatePresence>
      {!gone && (
        <motion.div
          key="loader"
          exit={{ opacity: 0, scale: 1.06, filter: 'blur(10px)' }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-10 bg-black"
          role="dialog"
          aria-label="Loading"
        >
          <Dial pct={pct} t={t} />
          <div className="h-24 flex flex-col items-center justify-start">
            {done ? (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-4">
                <button onClick={enter} autoFocus className="group">
                  <Brackets size={9} className="px-3 py-2 bg-accent/10 group-hover:bg-accent/20 transition-colors">
                    <span className="display-accent text-lg md:text-2xl tracking-wide">Enter the chamber</span>
                  </Brackets>
                </button>
                <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-muted">Better with speakers on</p>
              </motion.div>
            ) : (
              <p className="font-mono text-[13px] tracking-[0.2em] text-accent tabular-nums">
                <span className="text-muted">[</span>
                {String(Math.floor(pct)).padStart(3, '0')}
                <span className="text-muted">]</span>
              </p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
