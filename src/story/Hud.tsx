import { useTransform } from 'framer-motion'
import { profile } from '../content'
import { goToScene, progress, sceneAt, scrollMax, scrollPx, useMotionText, useSceneIndex } from './engine'
import { BOUNDS, LEVELS, SCENES, sceneIndex } from './scenes'

const LEVEL_LIST = Object.values(LEVELS)

function nextLabel(i: number) {
  const cur = SCENES[i].level.name
  const n = SCENES.slice(i + 1).find((s) => s.level.name !== cur)
  return n ? n.level.name : 'Contact'
}

function elevationAt(p: number) {
  const i = sceneAt(p)
  const [a, b] = BOUNDS[i]
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)))
  const here = SCENES[i].level.elev
  const there = (SCENES[i + 1] ?? SCENES[i]).level.elev
  // travel in the last 30% of each scene, like an elevator between floors
  const k = t < 0.7 ? 0 : (t - 0.7) / 0.3
  return here + (there - here) * k * k * (3 - 2 * k)
}

function StackIcon({ active }: { active: number }) {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
      {LEVEL_LIST.map((_, i) => {
        const y = 14 + i * 7
        const on = i === active
        return (
          <path
            key={i}
            d={`M32 ${y} L56 ${y + 7} L32 ${y + 14} L8 ${y + 7} Z`}
            fill={on ? '#b4ff39' : 'rgba(9,9,11,0.85)'}
            stroke={on ? '#b4ff39' : 'rgba(255,255,255,0.45)'}
            strokeWidth={0.8}
          />
        )
      })}
    </svg>
  )
}

function AudioWave({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 12" className="h-3 w-6" aria-hidden="true">
      <path
        d="M0 6 Q3 0 6 6 T12 6 T18 6 T24 6"
        fill="none"
        stroke="#b4ff39"
        strokeWidth="1.4"
        className={on ? 'animate-[wave_1s_linear_infinite]' : ''}
        strokeDasharray={on ? '3 2' : undefined}
      />
    </svg>
  )
}

export function Frame() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[60]" aria-hidden="true">
      <div className="absolute inset-3 md:inset-5 border border-white/10" />
      {[
        'left-3 top-3 md:left-5 md:top-5 border-l-2 border-t-2',
        'right-3 top-3 md:right-5 md:top-5 border-r-2 border-t-2',
        'left-3 bottom-3 md:left-5 md:bottom-5 border-l-2 border-b-2',
        'right-3 bottom-3 md:right-5 md:bottom-5 border-r-2 border-b-2',
      ].map((c) => (
        <span key={c} className={`absolute h-5 w-5 border-accent ${c}`} />
      ))}
      <span className="absolute left-3 md:left-5 top-[38%] h-[12vh] w-[2px] bg-accent" />
      <span className="hidden md:block absolute left-[30px] top-[58%] origin-left -rotate-90 font-mono text-[10px] uppercase tracking-[0.3em] text-muted whitespace-nowrap">
        Unit ID: {profile.unitId}
      </span>
      <div className="absolute inset-0 scanlines-overlay" />
    </div>
  )
}

export function TopBar({ audioOn, onAudio }: { audioOn: boolean; onAudio: () => void }) {
  return (
    <header className="fixed inset-x-0 top-0 z-[70] flex items-center justify-between px-8 md:px-11 pt-7 md:pt-9">
      <a
        href="#top"
        onClick={(e) => {
          e.preventDefault()
          goToScene(0, 0)
        }}
        className="flex items-center gap-2.5"
        aria-label={`${profile.name}, back to top`}
      >
        <span className="grid h-6 w-7 place-items-center bg-accent font-display text-[10px] font-black text-black [clip-path:polygon(0_0,100%_0,100%_70%,80%_100%,0_100%)]">
          {profile.monogram}
        </span>
        <span className="font-display font-black text-[15px] md:text-[19px] tracking-wide">{profile.wordmark}</span>
      </a>
      <button onClick={onAudio} className="flex items-center gap-2 font-mono text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-text" aria-pressed={audioOn}>
        <AudioWave on={audioOn} />
        <span>Audio</span>
        <span className="sr-only">{audioOn ? 'on' : 'off'}</span>
      </button>
    </header>
  )
}

export function Readouts() {
  const i = useSceneIndex()
  const s = SCENES[i]
  const levelIdx = LEVEL_LIST.findIndex((l) => l.id === s.level.id)
  const pct = useMotionText(progress, (p) => String(Math.round(p * 100)).padStart(3, '0'))
  const scroll = useMotionText(scrollPx, (y) => String(Math.round(y)).padStart(5, '0'))
  const max = useMotionText(scrollMax, (m) => String(Math.round(m)).padStart(5, '0'))
  const elev = useTransform(progress, elevationAt)
  const elevRef = useMotionText(elev, (e) => `${e >= 0 ? '+' : ''}${e.toFixed(1).padStart(4, '0')}`)

  return (
    <>
      <div className="pointer-events-none fixed bottom-[64px] md:bottom-[42px] left-8 md:left-11 z-[70] font-mono uppercase">
        <p className="text-accent text-xl md:text-[26px] leading-none tabular-nums">
          <span ref={pct}>000</span>
          <span className="text-[10px] text-muted">%</span>
        </p>
        <p className="mt-1.5 text-[10px] md:text-[11px] tracking-[0.18em] text-muted">
          Next // <span className="text-text">{nextLabel(i)}</span>
        </p>
        <p className="hidden md:block mt-0.5 text-[10px] tracking-[0.18em] text-muted/70 tabular-nums">
          Scroll <span ref={scroll}>00000</span> / <span ref={max}>00000</span>
        </p>
      </div>
      <div className="pointer-events-none fixed bottom-[64px] md:bottom-[38px] right-8 md:right-11 z-[70] flex items-end gap-3 font-mono uppercase">
        <div className="text-left">
          <p className="text-xl md:text-[26px] leading-none text-accent tabular-nums">
            {s.level.id}
            <span className="text-[10px] text-muted">/0{LEVEL_LIST.length}</span>
          </p>
          <p className="mt-1.5 text-[10px] md:text-[11px] tracking-[0.18em] text-text">{s.level.name}</p>
          <p className="hidden md:block mt-0.5 text-[10px] tracking-[0.18em] text-muted/70 tabular-nums">
            {s.level.tag} // <span ref={elevRef}>+25.0</span> M
          </p>
        </div>
        <div className="hidden md:block">
          <StackIcon active={levelIdx} />
        </div>
      </div>
    </>
  )
}

const NAV = [
  { label: 'Home', scene: 'hero', match: ['hero', 'manifestoA', 'manifestoB', 'reveal', 'collab'] },
  { label: 'About', scene: 'about', match: ['about', 'dome'] },
  { label: 'Work', scene: 'works', match: ['works'] },
  { label: 'Experience', scene: 'services', match: ['services', 'team'] },
]

export function BottomNav({ onContact, contactOpen }: { onContact: () => void; contactOpen: boolean }) {
  const i = useSceneIndex()
  const key = SCENES[i].key
  return (
    <nav aria-label="Pages" className="fixed bottom-3 md:bottom-5 left-1/2 z-[70] -translate-x-1/2">
      <div className="relative flex items-center gap-4 md:gap-8 px-6 md:px-12 pt-3 pb-2 font-mono text-[9px] md:text-[11px] uppercase tracking-[0.2em]">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 10 L6 0 L94 0 L100 10" fill="rgba(9,9,11,0.92)" stroke="rgba(255,255,255,0.18)" strokeWidth="0.3" vectorEffect="non-scaling-stroke" />
        </svg>
        {NAV.map((n) => {
          const active = !contactOpen && n.match.includes(key)
          return (
            <button
              key={n.label}
              onClick={() => goToScene(sceneIndex(n.scene), 0.03)}
              className={`relative flex items-center gap-1.5 ${active ? 'text-text' : 'text-muted hover:text-text'}`}
              aria-current={active ? 'page' : undefined}
            >
              {active && <span className="h-1.5 w-1.5 bg-accent" />}
              {n.label}
            </button>
          )
        })}
        <button
          onClick={onContact}
          className={`relative flex items-center gap-1.5 ${contactOpen ? 'text-text' : 'text-muted hover:text-text'}`}
        >
          {contactOpen && <span className="h-1.5 w-1.5 bg-accent" />}
          Contact
        </button>
      </div>
    </nav>
  )
}
