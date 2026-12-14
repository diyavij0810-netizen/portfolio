import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'

const RING_COUNT = 4
const SEGMENTS_PER_RING = 16

function Dial({ progress }: { progress: number }) {
  const size = 260
  const center = size / 2

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
      {/* Tick ring */}
      {Array.from({ length: 60 }).map((_, i) => {
        const angle = (i / 60) * Math.PI * 2
        const lit = (i / 60) * 100 < progress
        const r1 = size / 2 - 2
        const r2 = size / 2 - (i % 5 === 0 ? 12 : 7)
        return (
          <line
            key={i}
            x1={center + r1 * Math.cos(angle)}
            y1={center + r1 * Math.sin(angle)}
            x2={center + r2 * Math.cos(angle)}
            y2={center + r2 * Math.sin(angle)}
            stroke={lit ? '#b4ff39' : '#232329'}
            strokeWidth={1}
          />
        )
      })}

      {/* Segmented rings */}
      {Array.from({ length: RING_COUNT }).map((_, ring) => {
        const radius = 50 + ring * 24
        return Array.from({ length: SEGMENTS_PER_RING }).map((_, seg) => {
          const segAngle = (Math.PI * 2) / SEGMENTS_PER_RING
          const start = seg * segAngle
          const end = start + segAngle * 0.82
          const seed = (ring * 31 + seg * 17) % 100
          const lit = seed < progress
          const path = describeArc(center, center, radius, start, end)
          return (
            <path
              key={`${ring}-${seg}`}
              d={path}
              stroke={lit ? '#b4ff39' : 'rgba(255,255,255,0.08)'}
              strokeWidth={ring === 0 ? 10 : 14}
              fill="none"
              strokeLinecap="butt"
            />
          )
        })
      })}

      {/* Sweeping needle */}
      <motion.line
        x1={center}
        y1={center}
        x2={center}
        y2={center - size / 2 + 6}
        stroke="#b4ff39"
        strokeWidth={2}
        style={{ transformOrigin: `${center}px ${center}px` }}
        animate={{ rotate: progress * 3.6 * 6 }}
        transition={{ ease: 'linear', duration: 0.1 }}
      />

      {/* Center mark — original glyph, not a studio logo */}
      <circle cx={center} cy={center} r={22} fill="none" stroke="#b4ff39" strokeWidth={1.5} />
      <text
        x={center}
        y={center + 5}
        textAnchor="middle"
        fontSize="13"
        fontFamily="var(--font-mono)"
        fill="#e4e4e7"
      >
        DV
      </text>
    </svg>
  )
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = { x: cx + r * Math.cos(startAngle), y: cy + r * Math.sin(startAngle) }
  const end = { x: cx + r * Math.cos(endAngle), y: cy + r * Math.sin(endAngle) }
  const largeArc = endAngle - startAngle <= Math.PI ? 0 : 1
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`
}

export default function IntroLoader() {
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    if (sessionStorage.getItem('intro-seen') === '1') {
      setDone(true)
      setEntered(true)
      return
    }
    const id = setInterval(() => {
      setProgress((p) => {
        const next = Math.min(100, p + (2 + Math.random() * 6))
        if (next >= 100) clearInterval(id)
        return next
      })
    }, 90)
    return () => clearInterval(id)
  }, [])

  const handleEnter = () => {
    sessionStorage.setItem('intro-seen', '1')
    setEntered(true)
    setTimeout(() => setDone(true), 650)
  }

  if (done) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: entered ? 0 : 1 }}
        transition={{ duration: 0.6 }}
        className="fixed inset-0 z-[100] bg-bg flex flex-col items-center justify-center gap-8"
        style={{ pointerEvents: entered ? 'none' : 'auto' }}
      >
        <Dial progress={progress} />
        {progress >= 100 ? (
          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleEnter}
            className="font-mono text-sm uppercase tracking-[0.3em] text-accent border border-accent/40 rounded-full px-6 py-3 hover:bg-accent/10 transition-colors"
          >
            Enter Portfolio
          </motion.button>
        ) : (
          <p className="font-mono text-xs uppercase tracking-widest text-muted tabular-nums">
            Loading — {Math.floor(progress)}%
          </p>
        )}
      </motion.div>
    </AnimatePresence>
  )
}
