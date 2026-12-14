import { motion } from 'framer-motion'
import { aboutBeat, dome } from '../../content'
import { goToScene, useLocal } from '../engine'
import { sceneIndex } from '../scenes'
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

// 03 — Dome floor. The emblem + hologram are 3D; the overlay only labels the moment.
export function DomeBeat() {
  const local = useLocal('dome')
  const vis = useBeatOpacity(local, 0.08, 0.2, 0.85, 0.96)
  return (
    <motion.section style={vis} className="absolute inset-x-0 top-[17vh] flex flex-col items-center gap-3 px-6" aria-label="Dome">
      <IndexLabel name="Dome" />
      <p className="font-display font-extrabold uppercase tracking-[0.2em] text-sm md:text-base">{dome.note}</p>
      <div className="flex gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
        <span className="border border-white/20 px-3 py-1.5">Hold to interact</span>
        <button onClick={() => goToScene(sceneIndex('works'), 0.05)} className="pointer-events-auto text-text">
          <Brackets className="px-3 py-1.5">Tap to see more</Brackets>
        </button>
      </div>
    </motion.section>
  )
}
