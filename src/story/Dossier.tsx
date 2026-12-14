import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { capabilities, cities, collaborations, dossier, profile } from '../content'
import { useClock } from '../hooks/useClock'
import { IndexLabel } from './ui'

function Seal() {
  return (
    <div className="relative mx-auto h-[300px] w-[300px] md:h-[380px] md:w-[380px]">
      <svg viewBox="-100 -100 200 200" className="absolute inset-0 animate-[spin_40s_linear_infinite]" aria-hidden="true">
        <defs>
          <path id="seal-ring" d="M 0 -86 A 86 86 0 1 1 -0.1 -86" />
        </defs>
        <circle r={96} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={0.6} />
        <circle r={78} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={0.6} />
        <text fontFamily="var(--font-mono)" fontSize={7.6} letterSpacing={2.2} fill="#e4e4e7">
          <textPath href="#seal-ring" textLength={536} lengthAdjust="spacing">{dossier.seal}</textPath>
        </text>
      </svg>
      <div className="absolute inset-[22%] overflow-hidden rounded-full border border-accent/60">
        <img src="/media/portrait.webp" alt="DV-01 helmet portrait" className="h-full w-full object-cover scale-[1.7] translate-x-[6%] translate-y-[10%]" />
      </div>
    </div>
  )
}

function City({ c }: { c: (typeof cities)[number] }) {
  const time = useClock(c.tz)
  return (
    <div className="border-t border-white/20 pt-4">
      <p className="font-display font-black text-6xl md:text-7xl leading-none">{c.code}</p>
      <p className="mt-3 font-display font-extrabold uppercase">{c.name}</p>
      <p className="text-text/75">{c.line}</p>
      <p className="mt-3 font-mono text-[11px] uppercase tracking-widest text-muted">
        {c.lat} · {c.lon} · {c.zone} · <span className="text-accent tabular-nums">{time}</span>
      </p>
    </div>
  )
}

export default function Dossier({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[80] bg-black/92 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={`About ${profile.name}`}
        >
          <div data-lenis-prevent className="h-full overflow-y-auto overscroll-contain px-6 md:px-20 pt-28 pb-40">
            <div className="mx-auto max-w-6xl">
              <div className="flex flex-col items-center gap-6 md:flex-row md:justify-center md:gap-12">
                <h2 className="display-white text-5xl md:text-7xl">
                  I <span className="text-accent text-3xl align-middle">✦</span> am
                </h2>
                <Seal />
                <h2 className="display-accent text-5xl md:text-7xl">Diya Vij</h2>
              </div>

              <div className="mt-20 grid gap-14 md:grid-cols-2">
                {[dossier.manifesto, dossier.methods].map((a) => (
                  <article key={a.title}>
                    <IndexLabel name={a.title} className="mb-4" />
                    <p className="text-2xl md:text-3xl leading-snug">{a.big}</p>
                    <p className="mt-4 text-text/70 leading-relaxed">{a.small}</p>
                  </article>
                ))}
              </div>

              <p className="mt-24 text-center display-white text-3xl md:text-6xl leading-tight">
                {dossier.statement.split('. ')[0]}.
                <br />
                <span className="text-accent">{dossier.statement.split('. ')[1]}</span>
              </p>

              <div className="mt-24 grid gap-14 md:grid-cols-2">
                <article>
                  <IndexLabel name="Collaborations" className="mb-4" />
                  <ul className="grid grid-cols-2 gap-x-6 gap-y-3">
                    {collaborations.orgs.map((o) => (
                      <li key={o} className="font-display font-extrabold uppercase text-sm text-text/80 border-b border-white/10 pb-2">{o}</li>
                    ))}
                  </ul>
                </article>
                <article>
                  <IndexLabel name="Awards & recognition" className="mb-4" />
                  <ul>
                    {dossier.awards.map((a) => (
                      <li key={a.org + a.what} className="grid grid-cols-[1fr_auto] gap-4 border-b border-white/10 py-3">
                        <span>
                          <span className="block font-display font-extrabold uppercase text-sm">{a.org}</span>
                          <span className="text-text/70 text-sm">{a.what}</span>
                        </span>
                        <span className="font-mono text-accent">{a.count}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-muted">Learning // {dossier.learning}</p>
                </article>
              </div>

              <div className="mt-24">
                <IndexLabel name="Capabilities" className="mb-6" />
                <div className="grid gap-px bg-white/15 md:grid-cols-2">
                  {capabilities.groups.map((g) => (
                    <div key={g.layer} className="bg-black p-6">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-muted">{g.layer}</p>
                      <h3 className="mt-3 leading-none">
                        <span className="display-white text-2xl md:text-3xl">{g.title[0]} </span>
                        <span className="display-accent text-2xl md:text-3xl">{g.title[1]}</span>
                      </h3>
                      <p className="mt-3 text-text/70 text-sm leading-relaxed">{g.line}</p>
                      <ul className="mt-4 space-y-1 text-text/80 text-sm">
                        {g.items.map((it) => (
                          <li key={it}>— {it}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-24 grid gap-10 md:grid-cols-2">
                {cities.map((c) => (
                  <City key={c.code} c={c} />
                ))}
              </div>

              <div className="mt-24">
                <IndexLabel name="Education" className="mb-4" />
                <ul>
                  {dossier.education.map((e) => (
                    <li key={e.what} className="grid gap-1 md:grid-cols-[1fr_1fr_auto] md:gap-6 border-b border-white/10 py-4">
                      <span className="font-display font-extrabold uppercase text-sm">{e.what}</span>
                      <span className="text-text/75 text-sm">{e.where}</span>
                      <span className="font-mono text-xs text-accent">{e.when}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="fixed bottom-[82px] left-1/2 -translate-x-1/2 grid h-9 w-9 place-items-center border border-white/30 bg-black text-text hover:border-accent hover:text-accent"
            aria-label="Close About"
          >
            ✕
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
