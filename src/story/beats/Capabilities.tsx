import { AnimatePresence, motion, useMotionValueEvent } from 'framer-motion'
import { useState } from 'react'
import { capabilities } from '../../content'
import { ramp, useLocal } from '../engine'
import { useBeatOpacity } from '../ui'

// Beat 8 — 05 Capabilities. Blueprint sheet that flips through four layers while
// the character (nod clip) runs its visor "acceptance tests".
export default function Capabilities() {
  const local = useLocal('caps')
  const vis = useBeatOpacity(local, 0.03, 0.1, 0.93, 0.99)
  const [idx, setIdx] = useState(0)
  const [passed, setPassed] = useState(0)
  const n = capabilities.groups.length

  useMotionValueEvent(local, 'change', (v) => {
    const r = ramp(v, 0.06, 0.92)
    const i = Math.min(n - 1, Math.floor(r * n))
    setIdx((p) => (p === i ? p : i))
    const pass = Math.min(4, Math.floor(ramp(v, 0.1, 0.9) * 4.999))
    setPassed((p) => (p === pass ? p : pass))
  })

  const g = capabilities.groups[idx]

  return (
    <motion.section
      style={vis}
      className="absolute right-[4vw] md:right-[6vw] top-1/2 -translate-y-1/2 w-[92vw] md:w-[min(600px,46vw)]"
      aria-label="Capabilities"
    >
      <div className="relative border border-white/25 bg-black/70 backdrop-blur-md">
        {/* sheet header */}
        <div className="grid grid-cols-3 border-b border-white/20 font-mono text-[9px] md:text-[10px] uppercase tracking-widest">
          <div className="p-3">
            <p className="text-muted">Dwg no.</p>
            <p className="text-text">{capabilities.dwg}</p>
          </div>
          <div className="p-3 border-l border-white/20">
            <p className="text-muted">Sheet</p>
            <p className="text-text">
              <span className="text-accent">{String(idx + 1).padStart(2, '0')}</span> / {String(n).padStart(2, '0')}
            </p>
          </div>
          <div className="p-3 border-l border-white/20">
            <p className="text-muted">Layer</p>
            <p className="text-text truncate">{g.layer}</p>
          </div>
        </div>

        <div className="relative min-h-[300px] md:min-h-[330px] p-5 md:p-7 overflow-hidden">
          {/* blueprint grid */}
          <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:24px_24px]" />
          <AnimatePresence mode="wait">
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
              transition={{ duration: 0.35 }}
              className="relative"
            >
              <h2 className="leading-[0.9]">
                <span className="display-white block text-[clamp(2rem,3.6vw,3.6rem)]">{g.title[0]}</span>
                <span className="display-accent block text-[clamp(2rem,3.6vw,3.6rem)]">{g.title[1]}</span>
              </h2>
              <p className="mt-4 text-text/80 text-sm md:text-[15px] leading-relaxed max-w-md">{g.line}</p>
              <ul className="mt-5 space-y-2">
                {g.items.map((it, i) => (
                  <li key={it} className="flex items-center gap-3 border-b border-white/10 pb-2 text-sm md:text-[15px]">
                    <span className="font-mono text-[10px] text-accent">{String(i + 1).padStart(2, '0')}</span>
                    {it}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* acceptance tests */}
        <div className="border-t border-white/20 p-3 md:p-4">
          <div className="flex items-center justify-between font-mono text-[9px] md:text-[10px] uppercase tracking-widest mb-3">
            <span className="text-muted">Acceptance tests // visor</span>
            <span className="text-text">
              <span className="text-accent">{String(passed).padStart(2, '0')}</span> / 04 passed
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {capabilities.tests.map((t, i) => {
              const ok = i < passed
              return (
                <div key={t.name} className={`border ${ok ? 'border-accent/70' : 'border-white/15'} transition-colors`}>
                  <img src={t.img} alt={`Visor test: ${t.name}`} className={`aspect-[7/6] w-full object-cover transition-all duration-500 ${ok ? '' : 'grayscale brightness-50'}`} loading="lazy" />
                  <p className="flex justify-between px-1.5 py-1 font-mono text-[8px] md:text-[9px] uppercase tracking-wider">
                    <span>
                      {String(i + 1).padStart(2, '0')} {t.name}
                    </span>
                    <span className={ok ? 'text-accent' : 'text-muted'}>{ok ? 'Pass' : 'Ready'}</span>
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </motion.section>
  )
}
