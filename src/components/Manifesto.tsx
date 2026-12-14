import { motion } from 'framer-motion'
import { manifesto, profile } from '../content'

// Tall section whose content stays pinned on the left while the character
// (in the fixed scene) turns and steps to the right.
export default function Manifesto() {
  return (
    <section id="manifesto" className="relative min-h-[160vh]">
      <div className="sticky top-[18vh] px-6 md:pl-40 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, margin: '-20% 0px' }}
          transition={{ duration: 0.7 }}
        >
          <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest mb-4">
            <span className="h-px w-8 bg-accent" />
            <span className="text-accent">Index</span>
            <span className="text-muted">// Manifesto</span>
          </p>

          <p className="display-scan text-[clamp(2.2rem,5.5vw,5.5rem)]">Make the</p>
          <p className="text-[clamp(2rem,5vw,4.8rem)] font-light tracking-tight leading-none -mt-1">chaos</p>
          <p className="display-accent text-[clamp(2.2rem,5.5vw,5.5rem)] leading-[0.9]">invisible.</p>
        </motion.div>

        <ul className="mt-12 space-y-2">
          {manifesto
            .filter((l) => !l.startsWith('Make the chaos'))
            .map((line, i) => (
              <motion.li
                key={line}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, margin: '-15% 0px' }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="flex items-baseline gap-4"
              >
                <span className="font-mono text-[11px] italic text-accent shrink-0">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-xl md:text-2xl text-text/90">{line}</span>
              </motion.li>
            ))}
        </ul>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: false, margin: '-15% 0px' }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 max-w-md text-muted leading-relaxed"
        >
          {profile.headline} {profile.tagline}
        </motion.p>
      </div>
    </section>
  )
}
