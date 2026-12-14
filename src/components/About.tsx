import { about } from '../content'

export default function About() {
  return (
    <section id="about" className="relative px-6 md:pl-40 py-32 min-h-screen">
      {/* left-side glass panel; the character stays visible on the right */}
      <div className="max-w-3xl md:w-[62%] rounded-2xl border border-border/70 bg-bg/70 backdrop-blur-md p-8 md:p-12">
        <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest mb-4">
          <span className="h-px w-8 bg-accent" />
          <span className="text-accent">Index</span>
          <span className="text-muted">// About</span>
        </p>
        <h2 className="display-scan text-[clamp(1.8rem,3.6vw,3.4rem)] mb-12">
          {about.heading}
        </h2>

        <div className="grid md:grid-cols-2 gap-10">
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
