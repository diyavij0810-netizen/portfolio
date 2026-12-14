import { stack } from '../content'

export default function TechMarquee() {
  const row1 = stack.slice(0, Math.ceil(stack.length / 2))
  const row2 = stack.slice(Math.ceil(stack.length / 2))

  const Row = ({ items, reverse }: { items: string[]; reverse?: boolean }) => (
    <div className="overflow-hidden py-3">
      <div className={`marquee-track ${reverse ? 'marquee-track-reverse' : ''}`}>
        {[0, 1].map((i) => (
          <div key={i} className="flex gap-10 pr-10">
            {items.map((item) => (
              <span
                key={item}
                className="font-mono text-sm uppercase tracking-widest text-muted whitespace-nowrap"
              >
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <section id="stack" className="relative border-y border-border bg-surface">
      <Row items={row1} />
      <Row items={row2} reverse />
    </section>
  )
}
