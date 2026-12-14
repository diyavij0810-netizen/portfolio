import { sectionIndex } from '../content'

export default function SectionHUD() {
  return (
    <aside className="hidden lg:flex fixed left-6 top-1/2 -translate-y-1/2 z-40 flex-col gap-3 font-mono text-[11px] text-muted">
      {sectionIndex.map((s) => (
        <a key={s.id} href={s.href} className="group flex items-center gap-2 hover:text-accent transition-colors">
          <span className="text-muted/60 group-hover:text-accent">{s.id}</span>
          <span className="h-px w-4 bg-border group-hover:bg-accent transition-colors" />
          <span className="opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-widest">
            {s.label}
          </span>
        </a>
      ))}
    </aside>
  )
}
