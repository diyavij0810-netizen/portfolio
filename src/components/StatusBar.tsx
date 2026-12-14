import { useEffect, useState } from 'react'
import { sectionIndex } from '../content'

export default function StatusBar() {
  const [progress, setProgress] = useState(0)
  const [activeIdx, setActiveIdx] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement
      const scrolled = h.scrollTop
      const max = h.scrollHeight - h.clientHeight
      setProgress(max > 0 ? Math.min(100, Math.round((scrolled / max) * 100)) : 0)

      const sections = sectionIndex
        .map((s) => document.querySelector(s.href))
        .filter(Boolean) as HTMLElement[]
      let idx = 0
      sections.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= window.innerHeight * 0.4) idx = i
      })
      setActiveIdx(idx)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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
