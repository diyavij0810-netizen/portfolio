import { motion } from 'framer-motion'
import { projects } from '../content'

export default function Work() {
  return (
    <section id="work" className="relative bg-bg px-6 py-24 border-b border-border">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-3xl md:text-5xl font-medium tracking-tight mb-12">Live Projects</h2>

        <div className="divide-y divide-border border-t border-b border-border">
          {projects.map((p, i) => (
            <motion.a
              key={p.n}
              href={p.href}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="group flex flex-col md:flex-row md:items-center gap-4 md:gap-10 py-8 hover:bg-surface transition-colors px-2 -mx-2 rounded-lg"
            >
              <span className="font-mono text-sm text-muted shrink-0 w-10">{p.n}</span>
              <span className="text-2xl md:text-3xl font-medium tracking-tight flex-1 group-hover:text-accent transition-colors">
                {p.title}
              </span>
              <span className="text-muted text-sm max-w-md">{p.blurb}</span>
              <div className="flex gap-2 shrink-0">
                {p.tags.map((t) => (
                  <span
                    key={t}
                    className="font-mono text-[10px] uppercase tracking-widest border border-border rounded-full px-2.5 py-1 text-muted"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  )
}
