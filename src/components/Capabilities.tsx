import { capabilities } from '../content'

export default function Capabilities() {
  return (
    <section id="capabilities" className="relative bg-bg px-6 py-24 border-b border-border">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-3xl md:text-5xl font-medium tracking-tight mb-12">Capabilities</h2>

        <div className="grid md:grid-cols-2 gap-px bg-border border border-border rounded-2xl overflow-hidden">
          {capabilities.map((c) => (
            <div key={c.title} className="bg-bg p-8 hover:bg-surface transition-colors">
              <p className="text-xl font-medium mb-2">{c.title}</p>
              <p className="text-muted text-sm mb-6">{c.tagline}</p>
              <ul className="space-y-1.5 font-mono text-xs uppercase tracking-wide text-muted">
                {c.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-accent" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
