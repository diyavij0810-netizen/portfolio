import { profile } from '../content'
import { useClock } from '../hooks/useClock'

function Card({ place }: { place: typeof profile.location }) {
  const time = useClock(place.tz)
  return (
    <div className="border border-border rounded-2xl p-6">
      <p className="text-xl font-medium mb-4">{place.city}</p>
      <div className="grid grid-cols-2 gap-y-2 font-mono text-xs text-muted">
        <span>Lat</span>
        <span className="text-text text-right">{place.lat}</span>
        <span>Lng</span>
        <span className="text-text text-right">{place.lng}</span>
        <span>Time Zone</span>
        <span className="text-text text-right">{place.tz}</span>
        <span>Local Time</span>
        <span className="text-accent text-right tabular-nums">{time}</span>
      </div>
    </div>
  )
}

export default function Location() {
  return (
    <section id="where" className="relative bg-bg px-6 py-24 border-b border-border">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-3xl md:text-5xl font-medium tracking-tight mb-12">Where</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <Card place={profile.location} />
          <Card place={profile.baseCamp} />
        </div>
      </div>
    </section>
  )
}
