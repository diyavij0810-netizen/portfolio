import { sectionIndex } from '../content'
import { useActiveSection } from '../hooks/useActiveSection'

export default function StatusBar() {
  const { activeIdx, progress } = useActiveSection()
  const current = sectionIndex[activeIdx]
  const next = sectionIndex[activeIdx + 1] ?? sectionIndex[0]

  return (
    <div className="hidden md:flex fixed bottom-4 inset-x-6 z-[60] items-end justify-between font-mono text-[11px] text-muted pointer-events-none">
      <div>
        <span className="text-accent tabular-nums">{String(progress).padStart(3, '0')}%</span>
        <span className="ml-2">NEXT // {next.label.toUpperCase()}</span>
      </div>
      <div className="text-right">
        <span className="text-accent">{current.id}</span>
        <span>/{sectionIndex.length.toString().padStart(2, '0')}</span>
        <span className="ml-2 uppercase">{current.label}</span>
      </div>
    </div>
  )
}
