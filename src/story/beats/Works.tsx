import { motion, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'
import { works } from '../../content'
import { ramp, useLocal } from '../engine'
import { useBeatOpacity } from '../ui'

const STEP = 40 // degrees between screens
const R = 1150 // cylinder radius (px)

type Item = (typeof works.items)[number]

function Screen({ item, i }: { item: Item; i: number }) {
  return (
    <article
      className="absolute left-1/2 top-1/2 h-[430px] w-[760px] -ml-[380px] -mt-[215px] [backface-visibility:hidden]"
      style={{ transform: `rotateY(${-i * STEP}deg) translateZ(-${R}px)` }}
    >
      <div className="relative h-full w-full overflow-hidden border-[6px] border-[#111] bg-[#0c0c0e] shadow-[0_0_60px_rgba(0,0,0,0.8)]">
        {/* media placeholder: replace with a project image/video later */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(120% 90% at 70% 30%, ${item.hue}55 0%, transparent 55%), linear-gradient(135deg, #16171b 0%, #0a0a0c 70%)`,
          }}
        />
        <div
          className="absolute inset-0 opacity-40 mix-blend-overlay"
          style={{ background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.08) 0 1px, transparent 1px 3px)' }}
        />
        <p
          aria-hidden="true"
          className="absolute -right-4 top-6 font-display font-black uppercase leading-[0.8] text-[120px] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.18)] whitespace-nowrap"
        >
          {item.title}
        </p>
        <span className="absolute left-5 top-4 font-mono text-[12px] text-white/80">{String(i + 1).padStart(2, '0')}</span>
        <span
          className="absolute right-5 top-4 font-mono text-[11px] uppercase tracking-widest px-2 py-1 text-black"
          style={{ background: item.hue }}
        >
          {item.stat}
        </span>
        <div className="absolute inset-x-5 bottom-5">
          <h3 className="font-display font-black uppercase text-[34px] leading-none text-white">{item.title}</h3>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-widest text-white/70">{item.type}</p>
        </div>
      </div>
    </article>
  )
}

function useViewportScale() {
  const get = () => Math.min(1, Math.max(0.45, window.innerWidth / 1400))
  const [k, setK] = useState(get)
  useEffect(() => {
    const on = () => setK(get())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return k
}

export default function Works() {
  const local = useLocal('works')
  const vis = useBeatOpacity(local, 0.0, 0.05, 0.95, 1.0)
  const n = works.items.length
  const ry = useTransform(local, (v) => ramp(v, 0.08, 0.9) * (n - 1) * STEP)
  const ribbonX = useTransform(local, (v) => `${-v * 60}%`)
  const lift = useTransform(local, (v) => `${(1 - ramp(v, 0, 0.12)) * 18}vh`)
  const ribbon = `${works.ribbon} — `
  const k = useViewportScale()

  return (
    <motion.section style={vis} className="absolute inset-0 bg-black" aria-label="Selected works">
      {/* chamber backdrop */}
      <div className="absolute inset-0 opacity-50" style={{ backgroundImage: 'url(/media/rings.jpg)', backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(6px) brightness(0.45)' }} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_30%,black_85%)]" />
      <div className="absolute inset-x-0 top-[16%] h-px bg-accent/40" />
      <div className="absolute inset-x-0 top-[17%] h-px bg-accent/20" />

      <motion.div className="absolute inset-0 [perspective:1300px]" style={{ y: lift }}>
        <div className="absolute left-1/2 top-[45%] h-0 w-0 [transform-style:preserve-3d]" style={{ transform: `translateZ(${R - 420}px) scale(${k})` }}>
          <motion.div className="[transform-style:preserve-3d]" style={{ rotateY: ry }}>
            {works.items.map((it, i) => (
              <Screen key={it.title} item={it} i={i} />
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* floor ribbon */}
      <div className="absolute inset-x-0 bottom-[70px] overflow-hidden border-y border-accent/30 bg-black/60 py-2 [transform:perspective(800px)_rotateX(18deg)]">
        <motion.div className="flex whitespace-nowrap" style={{ x: ribbonX }}>
          {Array.from({ length: 6 }).map((_, k) => (
            <span key={k} className="flex items-center gap-6 pr-6">
              <span className="font-display font-black uppercase text-[clamp(2rem,4.6vw,4.4rem)] text-accent/80 leading-none">{ribbon}</span>
              <span className="font-mono text-[10px] md:text-xs uppercase tracking-widest text-accent/70 leading-tight">
                {works.meta[0]}
                <br />
                {works.meta[1]}
              </span>
              <span className="h-[1em] w-3 bg-accent/70 text-[clamp(2rem,4.6vw,4.4rem)]" />
            </span>
          ))}
        </motion.div>
      </div>
    </motion.section>
  )
}
