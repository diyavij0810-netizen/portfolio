import { motion } from 'framer-motion'
import { lazy, Suspense } from 'react'
import { profile } from '../content'
import { useScrollProgressRef } from '../hooks/useScrollProgressRef'

// Three.js is heavy — load the 3D figure in its own chunk so the page paints first.
const SentinelFigure = lazy(() => import('./SentinelFigure'))

export default function Hero() {
  const scrollProgress = useScrollProgressRef()

  return (
    <section id="home" className="relative min-h-screen flex flex-col justify-center px-6 pt-24 pb-12 overflow-hidden">
      <div className="absolute inset-0 opacity-70 pointer-events-none">
        <Suspense fallback={null}>
          <SentinelFigure scrollProgress={scrollProgress} />
        </Suspense>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl w-full">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="font-mono text-xs uppercase tracking-[0.3em] text-accent mb-6"
        >
          {profile.role} — Portfolio
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-7xl lg:text-8xl font-medium tracking-tight leading-[0.95] max-w-5xl"
        >
          <span className="glitch-text" data-text={profile.headline}>
            {profile.headline}
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-8 max-w-xl text-lg text-muted"
        >
          {profile.tagline}
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 flex flex-wrap items-center gap-4 font-mono text-[11px] uppercase tracking-widest text-muted"
        >
          <span className="border border-border rounded-full px-3 py-1.5">Scroll to explore</span>
          <span className="border border-border rounded-full px-3 py-1.5">PGP Sports Management, 2026–28</span>
          <span className="border border-border rounded-full px-3 py-1.5 text-accent border-accent/40">Open to work</span>
        </motion.div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl w-full mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 font-mono text-xs text-muted border-t border-border pt-6">
        <div>
          <p className="text-muted/60 uppercase tracking-widest text-[10px] mb-1">HQ</p>
          <p className="text-text">{profile.location.city}</p>
          <p>{profile.location.lat} / {profile.location.lng}</p>
        </div>
        <div>
          <p className="text-muted/60 uppercase tracking-widest text-[10px] mb-1">Base Camp</p>
          <p className="text-text">{profile.baseCamp.city}</p>
          <p>{profile.baseCamp.lat} / {profile.baseCamp.lng}</p>
        </div>
        <div>
          <p className="text-muted/60 uppercase tracking-widest text-[10px] mb-1">Status</p>
          <p className="text-accent">Available</p>
        </div>
        <div>
          <p className="text-muted/60 uppercase tracking-widest text-[10px] mb-1">Contact</p>
          <p className="text-text">{profile.email}</p>
          <p>{profile.phone}</p>
        </div>
      </div>
    </section>
  )
}
