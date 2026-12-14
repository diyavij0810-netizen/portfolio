import { recognition } from '../content'

export default function Recognition() {
  return (
    <section className="relative bg-bg px-6 py-16 border-b border-border">
      <div className="mx-auto max-w-7xl">
        <p className="font-mono text-xs uppercase tracking-widest text-accent mb-6">
          Certificates &amp; Recognition
        </p>
        <div className="flex flex-wrap gap-x-12 gap-y-4 justify-between">
          {recognition.map((r) => (
            <div key={r.org} className="flex items-baseline gap-3">
              <span className="font-mono text-sm text-accent shrink-0">{r.count}</span>
              <span className="text-muted">{r.org}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
