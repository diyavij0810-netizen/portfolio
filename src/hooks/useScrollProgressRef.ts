import { useEffect, useRef } from 'react'

/**
 * Tracks page scroll progress (0..1) in a ref so consumers like
 * react-three-fiber's useFrame can read it every frame without
 * triggering a React re-render on every scroll event.
 */
export function useScrollProgressRef() {
  const progress = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      progress.current = max > 0 ? Math.min(1, Math.max(0, h.scrollTop / max)) : 0
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return progress
}
