import { motion } from 'framer-motion'
import { profile } from '../content'

// The 3D character lives in the pinned <CharacterScene/> behind the page;
// the hero only frames it with giant split display type, top and bottom.
export default function Hero() {
  return (
    <section id="home" className="relative h-[100svh] min-h-[640px] overflow-hidden">
      {/* eyebrow */}
      <div className="absolute top-20 inset-x-0 flex items-center justify-center gap-4 font-mono text-[11px] uppercase tracking-[0.5em] text-muted">
        <span className="h-px w-16 bg-border" />
        {profile.heroEyebrow}
        <span className="h-px w-16 bg-border" />
      </div>

      {/* top word — sits behind the head line */}
      <motion.h1
        initial={{ opacity: 0, y: -30, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
        className="absolute top-[13vh] inset-x-0 text-center px-4"
      >
        <span className="sr-only">{profile.name} — </span>
        <span
          className="display-scan glitch-text block text-[clamp(3rem,13vw,13rem)]"
          data-text={profile.heroTop}
        >
          {profile.heroTop}
        </span>
      </motion.h1>

      {/* bottom word — overlaps the body */}
      <motion.p
        aria-hidden="true"
        initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.9, delay: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
        className="absolute bottom-[12vh] inset-x-0 text-center px-4"
      >
        <span
          className="display-scan glitch-text block text-[clamp(2.4rem,10.5vw,11rem)]"
          data-text={profile.heroBottom}
        >
          {profile.heroBottom}
        </span>
      </motion.p>

      {/* corner readouts */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="absolute left-6 md:left-10 bottom-[5vh] max-w-xs font-mono text-[11px] leading-relaxed text-muted hidden sm:block"
      >
        <p className="text-accent uppercase tracking-widest mb-1">{profile.name}</p>
        <p>{profile.role} — PGP Sports Management, Masters’ Union</p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="absolute right-6 md:right-10 bottom-[5vh] text-right font-mono text-[11px] leading-relaxed text-muted hidden sm:block"
      >
        <p className="uppercase tracking-widest">HQ // {profile.location.city}</p>
        <p>{profile.location.lat} / {profile.location.lng}</p>
        <p className="text-accent uppercase tracking-widest mt-1">● Open to work</p>
      </motion.div>
    </section>
  )
}
