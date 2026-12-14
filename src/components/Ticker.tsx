import { statusTicker } from '../content'

export default function Ticker() {
  return (
    <div className="border-y border-border bg-surface overflow-hidden py-3">
      <div className="ticker-track">
        {[0, 1].map((i) => (
          <span
            key={i}
            className="font-mono text-xs uppercase tracking-widest text-muted whitespace-nowrap pr-8"
          >
            {statusTicker.repeat(4)}
          </span>
        ))}
      </div>
    </div>
  )
}
