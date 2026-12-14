import { useEffect, useState } from 'react'
import { sectionIndex } from '../content'

/** Returns the index into `sectionIndex` of the section currently in view,
 *  and overall scroll progress (0-100), kept in sync via scroll events. */
export function useActiveSection() {
  const [activeIdx, setActiveIdx] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      setProgress(max > 0 ? Math.min(100, Math.round((h.scrollTop / max) * 100)) : 0)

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

  return { activeIdx, progress }
}
