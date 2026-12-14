import { profile } from '../content'

export default function Footer() {
  return (
    <footer id="contact" className="px-6 py-16">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row md:items-end justify-between gap-10">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-accent mb-3">Contact</p>
          <a
            href={`mailto:${profile.email}`}
            className="text-3xl md:text-5xl font-medium tracking-tight hover:text-accent transition-colors"
          >
            {profile.email}
          </a>
        </div>

        <div className="flex gap-6 font-mono text-xs uppercase tracking-widest text-muted">
          {profile.socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="hover:text-accent transition-colors">
              {s.label}
            </a>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl mt-16 pt-6 border-t border-border flex flex-wrap justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-muted/60">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <span>Built with React + Tailwind</span>
      </div>
    </footer>
  )
}
