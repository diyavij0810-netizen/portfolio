import { motion, useTransform } from 'framer-motion'
import { hero } from '../../content'
import { ramp, useLocal } from '../engine'

const SLICES = 7
// deterministic "random" offsets for the shatter
const OFFS = [-38, 26, -14, 44, -30, 18, -46]

function Slice({ i, local }: { i: number; local: ReturnType<typeof useLocal> }) {
  const top = (i / SLICES) * 100
  const bottom = 100 - ((i + 1) / SLICES) * 100
  const k = useTransform(local, (v) => ramp(v, 0.16 + i * 0.025, 0.62 + i * 0.02))
  const x = useTransform(k, (a) => `${OFFS[i] * a * a}vw`)
  const opacity = useTransform(k, (a) => 1 - a)
  return (
    <motion.span
      aria-hidden="true"
      className="display-scan absolute inset-0 text-center"
      style={{ x, opacity, clipPath: `inset(${top}% 0 ${bottom}% 0)` }}
    >
      {hero.bottom}
    </motion.span>
  )
}

export default function Hero({ entered }: { entered: boolean }) {
  const local = useLocal('hero')
  const topOpacity = useTransform(local, (v) => 1 - ramp(v, 0.5, 0.82))
  const topBlur = useTransform(local, (v) => `blur(${(ramp(v, 0.5, 0.82) * 14).toFixed(1)}px)`)
  const topY = useTransform(local, (v) => `${-ramp(v, 0.4, 0.85) * 6}vh`)
  const chrome = useTransform(local, (v) => 1 - ramp(v, 0.12, 0.3))
  const visibility = useTransform(local, (v) => (v > 1.05 || v < -0.05 ? 'hidden' : 'visible'))

  return (
    <motion.section className="absolute inset-0" style={{ visibility }} aria-label="Home">
      <motion.div style={{ opacity: chrome }} className="absolute top-[78px] inset-x-0 flex items-center justify-center gap-4 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.55em] text-muted">
        <span className="h-px w-10 md:w-28 bg-white/20" />
        {hero.eyebrow}
        <span className="h-px w-10 md:w-28 bg-white/20" />
      </motion.div>

      <motion.h1
        className="absolute inset-x-0 top-[12vh] md:top-[13vh] px-4 text-center"
        style={{ opacity: topOpacity, filter: topBlur, y: topY }}
      >
        <motion.span
          initial={false}
          animate={entered ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y: -40, filter: 'blur(14px)' }}
          transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1], delay: 0.35 }}
          className="display-scan glitch-text block text-[clamp(3.2rem,12.4vw,14rem)]"
          data-text={hero.top}
        >
          {hero.top}
        </motion.span>
        <span className="sr-only"> {hero.bottom} — Diya Vij portfolio</span>
      </motion.h1>

      <motion.div
        initial={false}
        animate={entered ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y: 40, filter: 'blur(14px)' }}
        transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1], delay: 0.5 }}
        className="absolute inset-x-0 bottom-[17vh] md:bottom-[13vh] px-4"
      >
        <div className="relative text-[clamp(2.3rem,10.6vw,12rem)] leading-[0.85]">
          {/* layout spacer so slices have the right box */}
          <span className="display-scan block text-center invisible">{hero.bottom}</span>
          {Array.from({ length: SLICES }).map((_, i) => (
            <Slice key={i} i={i} local={local} />
          ))}
        </div>
      </motion.div>

      {/* signal ticker */}
      <motion.div
        style={{ opacity: chrome }}
        className="hidden md:block absolute bottom-[44px] left-1/2 -translate-x-1/2 w-[70vw] md:w-[38vw] overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_20%,black_80%,transparent)]"
      >
        <div className="ticker-track font-mono text-[10px] uppercase tracking-[0.2em] text-muted/80 whitespace-nowrap">
          {[0, 1].map((k) => (
            <span key={k} className="pr-10">
              {Array.from({ length: 4 }).map(() => hero.ticker).join('   ·   ')}
            </span>
          ))}
        </div>
      </motion.div>
    </motion.section>
  )
}
