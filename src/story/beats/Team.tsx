import { motion, useMotionValueEvent, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { experience } from '../../content'
import { ramp, useLocal } from '../engine'
import { useBeatOpacity } from '../ui'
import { lockState, Reticle } from './Services'

const ROLES_END = 0.74

function HoldButton({ onDone }: { onDone: () => void }) {
  const [p, setP] = useState(0)
  const raf = useRef(0)
  const t0 = useRef(0)
  const stop = () => {
    cancelAnimationFrame(raf.current)
    setP(0)
  }
  const begin = () => {
    t0.current = performance.now()
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0.current) / 1100)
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
      className="relative w-full overflow-hidden border-y border-white/15 py-4 font-display font-extrabold uppercase tracking-wider text-accent select-none pointer-events-auto"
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

// 06 — Team / experience: lock on one hanging figure per role, then the open seat.
export default function Team({ onConnect }: { onConnect: () => void }) {
  const local = useLocal('team')
  const vis = useBeatOpacity(local, 0.02, 0.06, 2, 3)
  const n = experience.line.length
  const [st, setSt] = useState({ focus: 0, locked: true })
  useMotionValueEvent(local, 'change', (v) => {
    const s = lockState(v, 0.04, ROLES_END, n)
    setSt((p) => (p.focus === s.focus && p.locked === s.locked ? p : s))
  })
  const it = experience.line[st.focus]
  const hud = useTransform(local, (v) => 1 - ramp(v, ROLES_END, ROLES_END + 0.04))
  const end = useTransform(local, (v) => ramp(v, ROLES_END + 0.02, ROLES_END + 0.08))
  const card = useTransform(local, (v) => ramp(v, 0.82, 0.9))
  const cardY = useTransform(card, (o) => (1 - o) * 60)
  const cardVis = useTransform(card, (o) => (o < 0.02 ? 'hidden' : 'visible'))

  return (
    <motion.section style={vis} className="absolute inset-0" aria-label="Experience">
      <motion.div style={{ opacity: hud }} className="absolute inset-0">
        <Reticle locked={st.locked} tag={it.tag} sub={`${String(st.focus + 1).padStart(2, '0')} // ${it.where}`} />
        <div className="absolute left-1/2 top-[calc(50%+16vh)] -translate-x-1/2 w-[84vw] md:w-[460px] border border-white/15 bg-black/70 backdrop-blur-md px-4 py-3 text-center">
          <p className="font-mono text-[10px] md:text-[11px] uppercase tracking-widest">{it.role}</p>
          <p className="mt-2 text-sm text-text/75 leading-relaxed">{it.note}</p>
        </div>
      </motion.div>

      <motion.div style={{ opacity: end }} className="absolute bottom-[100px] inset-x-0 text-center">
        <p className="font-display font-extrabold uppercase tracking-[0.25em] text-[11px] md:text-sm">{experience.end}</p>
        <div className="mx-auto mt-2 flex w-40 gap-1">
          {experience.line.map((l) => (
            <span key={l.tag} className="h-1 flex-1 bg-accent/80" />
          ))}
        </div>
      </motion.div>

      <motion.div
        style={{ opacity: card, y: cardY, visibility: cardVis }}
        className="absolute left-1/2 top-[8vh] w-[min(360px,86vw)] -translate-x-1/2 border border-white/20 bg-black/85 backdrop-blur-md"
      >
        <div className="relative aspect-[4/3] overflow-hidden border-b border-white/15 bg-black">
          <img src="/media/wave-still.webp" alt="DV-01 waving" className="h-full w-full object-cover object-[50%_30%]" />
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
