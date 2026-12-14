import { motion } from 'framer-motion'
import { manifesto } from '../content'

export default function Manifesto() {
  return (
    <section className="px-6 py-24 border-b border-border">
      <div className="mx-auto max-w-5xl">
        {manifesto.map((line, i) => (
          <motion.div
            key={line}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className={`flex items-baseline gap-4 py-2 ${i % 2 === 1 ? 'ml-8 md:ml-16' : ''}`}
          >
            <span className="font-mono text-[11px] italic text-accent shrink-0">
              Index {String(i + 1).padStart(2, '0')}
            </span>
            <span className="text-2xl md:text-4xl font-medium tracking-tight text-text">
              {line}
            </span>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
