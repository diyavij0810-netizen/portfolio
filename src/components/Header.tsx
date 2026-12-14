import { useState } from 'react'
import { profile, nav } from '../content'

export default function Header() {
  const [audioOn, setAudioOn] = useState(false)

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-border/70 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
        <a href="#home" className="flex items-center gap-2 font-mono text-sm tracking-wide">
          <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
          <span className="text-text">{profile.name}</span>
        </a>

        <nav className="hidden md:flex items-center gap-8 font-mono text-xs uppercase tracking-widest text-muted">
          {nav.map((item) => (
            <a key={item.label} href={item.href} className="hover:text-accent transition-colors">
              {item.label}
            </a>
          ))}
        </nav>

        <button
          onClick={() => setAudioOn((v) => !v)}
          className="font-mono text-[11px] uppercase tracking-widest border border-border rounded-full px-3 py-1.5 text-muted hover:text-accent hover:border-accent/50 transition-colors"
        >
          Audio: {audioOn ? 'On' : 'Off'}
        </button>
      </div>
    </header>
  )
}
