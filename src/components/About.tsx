import { about } from '../content'

export default function About() {
  return (
    <section id="about" className="px-6 py-24 border-b border-border">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-3xl md:text-5xl font-medium tracking-tight mb-16 max-w-2xl">
          {about.heading}
        </h2>

        <div className="grid md:grid-cols-3 gap-12">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent mb-3">
              {about.manifestoTitle}
            </p>
            <p className="text-muted leading-relaxed">{about.manifestoBody}</p>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent mb-3">
              {about.methodsTitle}
            </p>
            <ul className="space-y-1.5">
              {about.methods.map((m, i) => (
                <li key={m} className="flex items-center gap-2 text-text">
                  <span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, '0')}</span>
                  {m}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent mb-3">
              {about.bodyTitle}
            </p>
            <p className="text-muted leading-relaxed mb-6">{about.body}</p>

            <p className="font-mono text-xs uppercase tracking-widest text-accent mb-3">
              {about.collaborationsTitle}
            </p>
            <div className="flex flex-wrap gap-2">
              {about.collaborations.map((c) => (
                <span
                  key={c}
                  className="font-mono text-[11px] border border-border rounded-full px-3 py-1 text-muted"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
