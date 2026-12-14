import { AnimatePresence, motion, useMotionValueEvent, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { experience } from '../../content'
import { ramp, useLocal } from '../engine'
import { Brackets, useBeatOpacity } from '../ui'

// x-centres (0..1) of the six figures in /media/turnaround.webp
const CENTERS = [0.077, 0.244, 0.408, 0.575, 0.733, 0.91]
const IMG_ASPECT = 2400 / 1350
const ROLES_END = 0.74

const ease = (t: number) => t * t * (3 - 2 * t)

function HoldButton({ onDone }: { onDone: () => void }) {
  const [p, setP] = useState(0)
  const raf = useRef(0)
  const start = useRef(0)
  const stop = () => {
    cancelAnimationFrame(raf.current)
    setP(0)
  }
  const begin = () => {
    start.current = performance.now()
    const tick = (now: number) => {
      const k = Math.min(1, (now - start.current) / 1100)
      setP(k)
      if (k >= 1) {
        onDone()
        setTimeout(() => setP(0), 300)
        return
      }
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  return (
    <button
      onPointerDown={begin}
      onPointerUp={stop}
      onPointerLeave={stop}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onDone()}
      className="relative w-full overflow-hidden border-y border-white/15 py-4 font-display font-extrabold uppercase tracking-wider text-accent select-none"
      aria-label={`${experience.card.hold} — opens the contact form`}
    >
      <span className="absolute inset-y-0 left-0 bg-accent/20" style={{ width: `${p * 100}%` }} />
      <span className="relative">
        {experience.card.hold} <span className="ml-1">»</span>
      </span>
      <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-muted">{String(Math.round(p * 100)).padStart(3, '0')}%</span>
    </button>
  )
}

export default function Experience({ onConnect }: { onConnect: () => void }) {
  const local = useLocal('exp')
  const vis = useBeatOpacity(local, 0.0, 0.05, 2, 3)
  const [role, setRole] = useState(0)
  const [vw, setVw] = useState(() => window.innerWidth)
  const [vh, setVh] = useState(() => window.innerHeight)

  useEffect(() => {
    const on = () => {
      setVw(window.innerWidth)
      setVh(window.innerHeight)
    }
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])

  const H = vh * 0.98
  const W = H * IMG_ASPECT
  const n = experience.line.length

  // pan so the focused figure sits under the reticle
  const x = useTransform(local, (v) => {
    const r = ramp(v, 0.04, ROLES_END) * (n - 1)
    const i = Math.min(n - 2, Math.floor(r))
    const f = ease(Math.min(1, (r - i) / 0.55))
    const cx = CENTERS[i] + (CENTERS[i + 1] - CENTERS[i]) * f
    return vw / 2 - cx * W
  })
  const lock = useTransform(local, (v) => {
    const r = ramp(v, 0.04, ROLES_END) * (n - 1)
    const frac = r - Math.floor(r)
    return v > ROLES_END + 0.02 ? 0 : frac < 0.55 && r < n - 1 ? 0.25 : 1
  })
  const endOpacity = useTransform(local, (v) => ramp(v, ROLES_END + 0.02, ROLES_END + 0.08))
  const cardOpacity = useTransform(local, (v) => ramp(v, 0.82, 0.9))
  const cardY = useTransform(cardOpacity, (o) => (1 - o) * 60)
  const cardVis = useTransform(cardOpacity, (o) => (o < 0.02 ? 'hidden' : 'visible'))
  const hudOpacity = useTransform(local, (v) => 1 - ramp(v, ROLES_END, ROLES_END + 0.04))

  useMotionValueEvent(local, 'change', (v) => {
    const r = ramp(v, 0.04, ROLES_END) * (n - 1)
    const i = Math.min(n - 1, Math.round(r))
    setRole((p) => (p === i ? p : i))
  })

  const it = experience.line[role]

  return (
    <motion.section style={vis} className="absolute inset-0 overflow-hidden bg-black" aria-label="Experience">
      <motion.img
        src="/media/turnaround.webp"
        alt="DV-01 standing in a line, one figure per role"
        className="absolute top-[7vh] max-w-none select-none"
        style={{ x, height: H, width: W }}
        draggable={false}
      />
      {/* spotlight */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_16%_55%_at_50%_45%,transparent_0%,rgba(0,0,0,0.25)_55%,rgba(0,0,0,0.82)_100%)]" />
      <div className="absolute inset-x-0 top-[62vh] h-px bg-accent/30" />

      {/* reticle + tag */}
      <motion.div style={{ opacity: hudOpacity }} className="absolute left-1/2 top-[9vh] -translate-x-1/2 flex flex-col items-center">
        <AnimatePresence mode="wait">
          <motion.span
            key={it.tag}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mb-2 bg-accent px-2 py-0.5 font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-widest text-black"
          >
            {it.tag}
          </motion.span>
        </AnimatePresence>
        <motion.div style={{ opacity: lock }}>
          <Brackets size={12} className="h-[15vh] w-[12vh]" />
        </motion.div>

      </motion.div>

      {/* role caption */}
      <motion.div style={{ opacity: hudOpacity }} className="absolute left-1/2 top-[64vh] -translate-x-1/2">
          <AnimatePresence mode="wait">
            <motion.div
              key={it.role}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-[82vw] md:w-[460px] border border-white/15 bg-black/75 backdrop-blur-md px-4 py-3 text-center"
            >
              <p className="font-mono text-[10px] md:text-[11px] uppercase tracking-widest text-text">
                {String(role + 1).padStart(2, '0')} // {it.role} // {it.where}
              </p>
              <p className="mt-2 text-sm text-text/75 leading-relaxed">{it.note}</p>
            </motion.div>
          </AnimatePresence>
      </motion.div>

      {/* end of the line */}
      <motion.div style={{ opacity: endOpacity }} className="absolute bottom-[96px] md:bottom-[100px] inset-x-0 text-center">
        <p className="font-display font-extrabold uppercase tracking-[0.25em] text-[11px] md:text-sm text-text">{experience.end}</p>
        <div className="mx-auto mt-2 flex w-40 gap-1">
          {experience.line.map((l) => (
            <span key={l.tag} className="h-1 flex-1 bg-accent/80" />
          ))}
        </div>
      </motion.div>

      {/* open seat card */}
      <motion.div
        style={{ opacity: cardOpacity, y: cardY, visibility: cardVis }}
        className="absolute left-1/2 top-[8vh] w-[min(360px,86vw)] -translate-x-1/2 border border-white/20 bg-black/85 backdrop-blur-md"
      >
        <div className="relative aspect-[4/3] overflow-hidden border-b border-white/15">
          <video src="/media/wave.mp4" poster="/media/wave.jpg" autoPlay loop muted playsInline className="h-full w-full object-cover scale-[1.6] translate-y-[8%]" />
          <div className="absolute left-3 top-2 font-mono text-[10px] uppercase tracking-widest text-muted">{experience.card.eyebrow} //</div>
          <div className="absolute left-3 top-6 display-white text-4xl">{experience.card.title}</div>
          <div className="absolute right-3 bottom-2 font-mono text-[10px] uppercase tracking-widest text-accent">● {experience.card.badge}</div>
        </div>
        <HoldButton onDone={onConnect} />
        <p className="px-4 py-3 text-sm text-text/80 leading-relaxed">{experience.card.body}</p>
        <div className="m-3 mt-0 grid grid-cols-[1fr_auto] items-end gap-2 border border-accent/60 p-3">
          <p className="text-lg leading-tight">
            <span className="text-accent">{experience.card.big[0]}</span> {experience.card.big[1]}
            <br />
            {experience.card.big[2]} <span className="text-accent">{experience.card.big[3]}</span>
          </p>
          <span className="display-accent text-3xl">{experience.card.stat}</span>
        </div>
      </motion.div>
    </motion.section>
  )
}
