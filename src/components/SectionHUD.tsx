import { sectionIndex } from '../content'
import { useActiveSection } from '../hooks/useActiveSection'

export default function SectionHUD() {
  const { activeIdx } = useActiveSection()

  return (
    <aside className="hidden lg:flex fixed left-6 top-1/2 -translate-y-1/2 z-40 flex-col gap-3 font-mono text-[11px] text-muted">
      {sectionIndex.map((s, i) => {
        const active = i === activeIdx
        return (
          <a
            key={s.id}
            href={s.href}
            className={`group flex items-center gap-2 transition-colors ${active ? 'text-accent' : 'hover:text-accent'}`}
          >
            <span className={active ? 'text-accent' : 'text-muted/60 group-hover:text-accent'}>{s.id}</span>
            <span className={`h-px transition-all ${active ? 'w-6 bg-accent' : 'w-4 bg-border group-hover:bg-accent'}`} />
            <span className={`uppercase tracking-widest transition-opacity ${active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
              {s.label}
            </span>
          </a>
        )
      })}
    </aside>
  )
}
