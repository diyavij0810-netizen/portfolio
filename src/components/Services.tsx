import { services } from '../content'

export default function Services() {
  return (
    <section id="experience" className="relative bg-bg px-6 py-24 border-b border-border">
      <div className="mx-auto max-w-7xl border border-border rounded-2xl p-6 md:p-10 relative">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest text-muted border-b border-border pb-4 mb-10">
          <span>{services.sheetLabel}</span>
          <span>{services.drawingNo}</span>
          <span>{services.layer}</span>
        </div>

        <h2 className="text-3xl md:text-5xl font-medium tracking-tight mb-12">
          {services.heading}
        </h2>

        <div className="grid md:grid-cols-2 gap-x-12 gap-y-8">
          {services.items.map((item) => (
            <div key={item.n} className="flex gap-4 border-t border-border pt-4">
              <span className="font-mono text-xs text-accent shrink-0">{item.n}</span>
              <div>
                <p className="text-text font-medium mb-1">{item.title}</p>
                <p className="text-muted text-sm leading-relaxed">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
