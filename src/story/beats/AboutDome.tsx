import { motion, useTransform } from 'framer-motion'
import { aboutBeat, cities, dome, profile } from '../../content'
import { useClock } from '../../hooks/useClock'
import { useLocal } from '../engine'
import { Brackets, IndexLabel, RevealLine, useBeatOpacity } from '../ui'

// Beat 5 — 02 About. The character powers on; "I ✦ AM / DIYA VIJ".
export function AboutBeat({ onOpen }: { onOpen: () => void }) {
  const local = useLocal('about')
  const vis = useBeatOpacity(local, 0.05, 0.14, 0.9, 0.98)
  return (
    <motion.section style={vis} className="absolute inset-x-0 top-[56vh] md:top-[58vh] flex flex-col items-center px-6" aria-label="About">
      <div className="w-fit">
        <RevealLine local={local} inAt={0.1}>
          <IndexLabel name="About" className="mb-2" />
        </RevealLine>
        <h2 className="text-center leading-[0.9]">
          <RevealLine local={local} inAt={0.14} from={0} className="display-white text-[clamp(2rem,4.2vw,4.8rem)]">
            {aboutBeat.lead} <span className="text-accent align-middle text-[0.6em]">{aboutBeat.sep}</span> {aboutBeat.mid}
          </RevealLine>
          <RevealLine local={local} inAt={0.2} from={0} className="display-accent text-[clamp(2.6rem,6.6vw,7.4rem)]">
            {aboutBeat.punch}
          </RevealLine>
        </h2>
      </div>
      <RevealLine local={local} inAt={0.3} from={0} className="mt-6">
        <button onClick={onOpen} className="group font-mono text-[11px] uppercase tracking-[0.3em] text-text">
          <Brackets className="px-5 py-3 group-hover:bg-accent/10 transition-colors">
            {aboutBeat.cta} <span className="ml-2 text-accent">↗</span>
          </Brackets>
        </button>
      </RevealLine>
    </motion.section>
  )
}

function CityBlock({ c, align }: { c: (typeof cities)[number]; align: 'left' | 'right' }) {
  const time = useClock(c.tz)
  return (
    <div className={`w-[38vw] md:w-[30vw] ${align === 'right' ? 'text-left' : 'text-left'}`}>
      <p className="font-display font-black text-[clamp(3rem,10vw,10rem)] leading-[0.85] text-white">{c.code}</p>
      <div className="mt-3 border-t border-white/20 pt-3">
        <p className="font-display font-extrabold uppercase text-sm md:text-base">{c.name}</p>
        <p className="mt-1 text-sm md:text-[17px] text-text/80 leading-snug max-w-sm">{c.line}</p>
      </div>
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 border-t border-white/15 font-mono text-[9px] md:text-[10px] uppercase tracking-widest">
        {[
          ['Lat', c.lat],
          ['Lon', c.lon],
          ['Zone', c.zone],
          ['Local', time],
        ].map(([k, v], i) => (
          <div key={k} className={`pt-2 pr-2 ${i ? 'border-l border-white/15 pl-2' : ''}`}>
            <p className="text-muted">{k}</p>
            <p className={`tabular-nums ${k === 'Local' ? 'text-accent' : 'text-text'}`}>{v}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function Emblem({ local }: { local: ReturnType<typeof useLocal> }) {
  const rotate = useTransform(local, (v) => v * 120)
  const counter = useTransform(local, (v) => -v * 200)
  const segs = Array.from({ length: 24 })
  return (
    <div className="relative h-[34vh] w-[34vh] md:h-[40vh] md:w-[40vh]">
      <motion.svg viewBox="-100 -100 200 200" className="absolute inset-0" style={{ rotate }}>
        {segs.map((_, i) => {
          const a0 = (i / 24) * Math.PI * 2 + 0.03
          const a1 = ((i + 1) / 24) * Math.PI * 2 - 0.03
          const r = 92
          const lit = i % 5 === 0
          return (
            <path
              key={i}
              d={`M ${Math.cos(a0) * r} ${Math.sin(a0) * r} A ${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r}`}
              stroke={lit ? '#b4ff39' : 'rgba(255,255,255,0.35)'}
              strokeWidth={lit ? 5 : 2}
              fill="none"
            />
          )
        })}
        {Array.from({ length: 72 }).map((_, i) => {
          const a = (i / 72) * Math.PI * 2
          return <line key={i} x1={Math.cos(a) * 98} y1={Math.sin(a) * 98} x2={Math.cos(a) * (i % 6 ? 96 : 94)} y2={Math.sin(a) * (i % 6 ? 96 : 94)} stroke="rgba(255,255,255,0.5)" strokeWidth={0.6} />
        })}
      </motion.svg>
      <motion.svg viewBox="-100 -100 200 200" className="absolute inset-[14%]" style={{ rotate: counter }}>
        {Array.from({ length: 10 }).map((_, i) => {
          const a0 = (i / 10) * Math.PI * 2 + 0.06
          const a1 = ((i + 1) / 10) * Math.PI * 2 - 0.06
          const r = 90
          return (
            <path key={i} d={`M ${Math.cos(a0) * r} ${Math.sin(a0) * r} A ${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r}`} stroke={i % 3 ? 'rgba(255,255,255,0.2)' : '#b4ff39'} strokeWidth={10} fill="none" />
          )
        })}
      </motion.svg>
      <div className="absolute inset-[30%] grid place-items-center rounded-full border border-accent/60 bg-black/60 backdrop-blur-sm">
        <span className="display-accent text-[6vh]">{profile.monogram}</span>
      </div>
    </div>
  )
}

// Beat 6 — 03 Dome. Emblem + the two cities, live clocks.
export function DomeBeat() {
  const local = useLocal('dome')
  const vis = useBeatOpacity(local, 0.05, 0.16, 0.88, 0.97)
  return (
    <motion.section style={vis} className="absolute inset-0 flex flex-col items-center justify-center px-8 md:px-20" aria-label="Where">
      <p className="absolute top-[80px] flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.5em] text-muted">
        <span className="h-px w-16 md:w-40 bg-white/20" />
        {dome.label}
        <span className="h-px w-16 md:w-40 bg-white/20" />
      </p>
      <div className="flex w-full max-w-[1400px] items-center justify-between gap-4">
        <RevealLine local={local} inAt={0.1}>
          <CityBlock c={cities[0]} align="left" />
        </RevealLine>
        <div className="hidden md:block">
          <Emblem local={local} />
        </div>
        <RevealLine local={local} inAt={0.14} from={24}>
          <CityBlock c={cities[1]} align="right" />
        </RevealLine>
      </div>
      <p className="absolute bottom-[110px] font-mono text-[10px] uppercase tracking-[0.3em] text-muted">{dome.note}</p>
    </motion.section>
  )
}
