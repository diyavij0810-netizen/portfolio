import { motion } from 'framer-motion'
import { profile } from '../content'

// Transparent, full-height: the character fades back in on the right and waves.
export default function Footer() {
  return (
    <footer id="contact" className="relative min-h-[100svh] flex flex-col justify-end px-6 md:pl-40 pt-32 pb-16">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="md:w-[58%]"
      >
        <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest mb-4">
          <span className="h-px w-8 bg-accent" />
          <span className="text-accent">Index</span>
          <span className="text-muted">// Contact</span>
        </p>
        <p className="display-scan text-[clamp(2.4rem,6vw,6rem)]">Let’s</p>
        <p className="display-accent text-[clamp(2.4rem,6vw,6rem)] leading-[0.9] mb-10">talk.</p>

        <a
          href={`mailto:${profile.email}`}
          className="block text-2xl md:text-4xl font-medium tracking-tight hover:text-accent transition-colors break-all"
        >
          {profile.email}
        </a>
        <a href={`tel:${profile.phone.replace(/\s+/g, '')}`} className="mt-2 block font-mono text-sm text-muted hover:text-accent">
          {profile.phone}
        </a>

        <div className="mt-8 flex gap-6 font-mono text-xs uppercase tracking-widest text-muted">
          {profile.socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="hover:text-accent transition-colors">
              {s.label} ↗
            </a>
          ))}
        </div>
      </motion.div>

      <div className="mt-20 pt-6 border-t border-border/60 flex flex-wrap justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-muted/60">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>Signal // end of transmission</span>
      </div>
    </footer>
  )
}
