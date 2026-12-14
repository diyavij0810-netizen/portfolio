import { AnimatePresence, motion, useMotionValueEvent, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'
import { capabilities } from '../../content'
import { ramp, useLocal } from '../engine'
import { Brackets, useBeatOpacity } from '../ui'

/** Which figure the camera is on, and whether it has settled (matches director.stepper). */
export function lockState(l: number, a: number, b: number, count: number) {
  const r = ramp(l, a, b) * (count - 1)
  const i = Math.floor(r)
  const frac = r - i
  const focus = Math.min(count - 1, i + (frac >= 0.3 ? 1 : 0))
  const locked = r >= count - 1 || frac >= 0.6 || frac === 0
  return { focus, locked }
}

export function Reticle({ locked, tag, sub }: { locked: boolean; tag: string; sub?: string }) {
  return (
    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
      <AnimatePresence mode="wait">
        <motion.span
          key={tag}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: locked ? 1 : 0.4, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          className="mb-2 bg-accent px-2 py-0.5 font-mono text-[10px] md:text-[11px] font-bold uppercase tracking-widest text-black"
        >
          {tag}
        </motion.span>
      </AnimatePresence>
      <motion.div animate={{ scale: locked ? 1 : 1.25, opacity: locked ? 1 : 0.35 }} transition={{ duration: 0.35 }}>
        <Brackets size={12} className="h-[13vh] w-[11vh]" />
      </motion.div>
      {sub && <p className="mt-2 font-mono text-[9px] md:text-[10px] uppercase tracking-widest text-text/80 whitespace-nowrap">{sub}</p>}
    </div>
  )
}

// 05 — Services. Camera locks onto one hanging figure per capability; tap opens the sheet.
export default function Services({ onOpen }: { onOpen: (i: number) => void }) {
  const local = useLocal('services')
  const vis = useBeatOpacity(local, 0.06, 0.12, 0.95, 1.0)
  const n = capabilities.groups.length
  const [st, setSt] = useState({ focus: 0, locked: true })
  useMotionValueEvent(local, 'change', (v) => {
    const s = lockState(v, 0.08, 0.92, n)
    setSt((p) => (p.focus === s.focus && p.locked === s.locked ? p : s))
  })
  const g = capabilities.groups[st.focus]
  const ctaOpacity = useTransform(local, (v) => (v > 0.1 && v < 0.94 ? 1 : 0))
  return (
    <motion.section style={vis} className="absolute inset-0" aria-label="Services">
      <Reticle locked={st.locked} tag={`${g.title[0]} ${g.title[1]}`} sub={`${capabilities.dwg} // ${g.layer}`} />
      <motion.div style={{ opacity: ctaOpacity }} className="absolute left-1/2 top-[calc(50%+16vh)] -translate-x-1/2 text-center">
        <p className="mx-auto max-w-sm px-6 text-sm text-text/80 leading-relaxed">{g.line}</p>
        <button onClick={() => onOpen(st.focus)} className="mt-4 group font-mono text-[11px] uppercase tracking-[0.3em] pointer-events-auto">
          <Brackets className="px-4 py-2 group-hover:bg-accent/10 transition-colors">Tap to see more</Brackets>
        </button>
      </motion.div>
    </motion.section>
  )
}

/** The blueprint sheet: Dwg no / Sheet / Layer, capability, list, visor acceptance tests. */
export function ServiceSheet({ index, onClose }: { index: number | null; onClose: () => void }) {
  const [passed, setPassed] = useState(0)
  useEffect(() => {
    if (index === null) return
    setPassed(0)
    const ids = [1, 2, 3, 4].map((k) => setTimeout(() => setPassed(k), 450 * k))
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => {
      ids.forEach(clearTimeout)
      window.removeEventListener('keydown', esc)
    }
  }, [index, onClose])
  const n = capabilities.groups.length
  return (
    <AnimatePresence>
      {index !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] grid place-items-center bg-black/70 backdrop-blur-sm p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Service sheet"
        >
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-[min(640px,94vw)] border border-white/25 bg-[#050506]"
          >
            {(() => {
              const g = capabilities.groups[index]
              return (
                <>
                  <div className="grid grid-cols-[1fr_auto_1.4fr_auto] border-b border-white/20 font-mono text-[9px] md:text-[10px] uppercase tracking-widest">
                    <div className="p-3">
                      <p className="text-muted">Dwg no.</p>
                      <p>{capabilities.dwg}</p>
                    </div>
                    <div className="p-3 border-l border-white/20">
                      <p className="text-muted">Sheet</p>
                      <p>
                        <span className="text-accent">{String(index + 1).padStart(2, '0')}</span> / {String(n).padStart(2, '0')}
                      </p>
                    </div>
                    <div className="p-3 border-l border-white/20 truncate">
                      <p className="text-muted">Layer</p>
                      <p className="truncate">{g.layer}</p>
                    </div>
                    <button onClick={onClose} className="border-l border-white/20 px-4 text-accent" aria-label="Close sheet">
                      ✕
                    </button>
                  </div>
                  <div className="relative p-6 md:p-8">
                    <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:24px_24px]" />
                    <h2 className="relative leading-[0.9]">
                      <span className="display-white block text-4xl md:text-5xl">{g.title[0]}</span>
                      <span className="display-accent block text-4xl md:text-5xl">{g.title[1]}</span>
                    </h2>
                    <p className="relative mt-4 text-text/80 leading-relaxed">{g.line}</p>
                    <ul className="relative mt-5 space-y-2">
                      {g.items.map((it, i) => (
                        <li key={it} className="flex items-center gap-3 border-b border-white/10 pb-2">
                          <span className="font-mono text-[10px] text-accent">{String(i + 1).padStart(2, '0')}</span>
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-t border-white/20 p-4">
                    <div className="mb-3 flex justify-between font-mono text-[10px] uppercase tracking-widest">
                      <span className="text-muted">Acceptance tests // visor</span>
                      <span>
                        <span className="text-accent">{String(passed).padStart(2, '0')}</span> / 04 passed
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {capabilities.tests.map((t, i) => {
                        const ok = i < passed
                        return (
                          <div key={t.name} className={`border ${ok ? 'border-accent/70' : 'border-white/15'} transition-colors`}>
                            <img src={t.img} alt={`Visor test: ${t.name}`} className={`aspect-[7/6] w-full object-cover transition-all duration-500 ${ok ? '' : 'grayscale brightness-50'}`} />
                            <p className="flex justify-between px-1.5 py-1 font-mono text-[8px] md:text-[9px] uppercase">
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
                </>
              )
            })()}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
