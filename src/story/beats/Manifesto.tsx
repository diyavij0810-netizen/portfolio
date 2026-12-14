import { motion } from 'framer-motion'
import { collaborations, manifestoA, manifestoB } from '../../content'
import { useLocal } from '../engine'
import { IndexLabel, RevealLine, useBeatOpacity } from '../ui'

// Beat 2 — text left, character turning on the right.
export function ManifestoA() {
  const local = useLocal('manifestoA')
  const vis = useBeatOpacity(local, 0.02, 0.08, 0.95, 1.0)
  return (
    <motion.section style={vis} className="absolute left-[7vw] md:left-[9vw] top-[15vh] md:top-[13vh] max-w-[86vw]" aria-label="Manifesto">
      <RevealLine local={local} inAt={0.04}>
        <IndexLabel name="Manifesto" className="mb-3" />
      </RevealLine>
      <h2 className="leading-[0.95]">
        <RevealLine local={local} inAt={0.08} className="display-white text-[clamp(2.1rem,4.4vw,5rem)]">{manifestoA.lead}</RevealLine>
        <RevealLine local={local} inAt={0.14} className="font-light tracking-tight text-[clamp(2.2rem,4.6vw,5.3rem)] -mt-1">{manifestoA.middle}</RevealLine>
        <RevealLine local={local} inAt={0.2} className="display-accent text-[clamp(2.4rem,5vw,5.8rem)]">{manifestoA.punch}</RevealLine>
      </h2>
    </motion.section>
  )
}

// Beat 3 — character has turned across to the left; text on the right.
export function ManifestoB() {
  const local = useLocal('manifestoB')
  const vis = useBeatOpacity(local, 0.02, 0.08, 0.95, 1.0)
  return (
    <motion.section style={vis} className="absolute right-[6vw] md:right-[7vw] top-[22vh] md:top-[17vh] max-w-[86vw]" aria-label="Manifesto, continued">
      <RevealLine local={local} inAt={0.04} from={24}>
        <IndexLabel name="Manifesto" className="mb-3" />
      </RevealLine>
      <h2 className="leading-[0.95]">
        <RevealLine local={local} inAt={0.08} from={24} className="display-white text-[clamp(2.1rem,4.4vw,5rem)]">{manifestoB.lead}</RevealLine>
        <RevealLine local={local} inAt={0.13} from={24} className="display-accent text-[clamp(2.4rem,5vw,5.8rem)]">{manifestoB.punch}</RevealLine>
        <RevealLine local={local} inAt={0.18} from={24} className="font-light tracking-tight text-[clamp(2.2rem,4.6vw,5.3rem)] -mt-1">{manifestoB.middle}</RevealLine>
        <RevealLine local={local} inAt={0.23} from={24} className="display-white text-[clamp(2.1rem,4.4vw,5rem)]">{manifestoB.end}</RevealLine>
      </h2>
    </motion.section>
  )
}

// Beat 4 — camera pulls back into the chamber; collaborations.
export function Collaborations() {
  const local = useLocal('collab')
  const vis = useBeatOpacity(local, 0.03, 0.1, 0.92, 0.99)
  return (
    <motion.section style={vis} className="absolute inset-x-0 top-[20vh] md:top-[24vh] flex flex-col items-center px-6" aria-label="Collaborations">
      <div className="w-fit">
        <RevealLine local={local} inAt={0.06}>
          <IndexLabel name="Collaborations" className="mb-3" />
        </RevealLine>
        <h2 className="leading-[0.95]">
          <RevealLine local={local} inAt={0.1} className="display-white text-[clamp(2rem,4.4vw,5rem)] md:pl-[8vw]">{collaborations.lead}</RevealLine>
          <RevealLine local={local} inAt={0.15} className="font-light tracking-tight text-[clamp(2.1rem,4.6vw,5.3rem)] -mt-1">{collaborations.middle}</RevealLine>
          <RevealLine local={local} inAt={0.2} className="display-accent text-[clamp(2.3rem,5vw,5.8rem)] md:pl-[8vw]">{collaborations.punch}</RevealLine>
        </h2>
      </div>
      <ul className="mt-[7vh] grid grid-cols-3 md:grid-cols-7 gap-x-8 gap-y-5 max-w-6xl" aria-label="Organisations I have worked with">
        {collaborations.orgs.map((o, i) => (
          <li key={o} className="text-center">
            <RevealLine local={local} inAt={0.28 + (i % 7) * 0.02 + Math.floor(i / 7) * 0.04} from={0} className="font-display font-extrabold uppercase text-[11px] md:text-[13px] tracking-wide text-white/70">
              {o}
            </RevealLine>
          </li>
        ))}
      </ul>
    </motion.section>
  )
}
