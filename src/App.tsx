import Lenis from 'lenis'
import { lazy, Suspense, useEffect } from 'react'
import About from './components/About'
import Capabilities from './components/Capabilities'
import Footer from './components/Footer'
import Header from './components/Header'
import Hero from './components/Hero'
import HUDFrame from './components/HUDFrame'
import IntroLoader from './components/IntroLoader'
import Location from './components/Location'
import Manifesto from './components/Manifesto'
import Recognition from './components/Recognition'
import SectionHUD from './components/SectionHUD'
import Services from './components/Services'
import StatusBar from './components/StatusBar'
import TechMarquee from './components/TechMarquee'
import Ticker from './components/Ticker'
import Work from './components/Work'

// Three.js + the GLB load in their own chunk so the page paints first.
const CharacterScene = lazy(() => import('./scene/CharacterScene'))

function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.09, anchors: true, wheelMultiplier: 0.9 })
    let id = 0
    const raf = (t: number) => {
      lenis.raf(t)
      id = requestAnimationFrame(raf)
    }
    id = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(id)
      lenis.destroy()
    }
  }, [])
}

function App() {
  useSmoothScroll()

  return (
    <div className="min-h-screen bg-bg text-text scanlines">
      <IntroLoader />
      <Suspense fallback={null}>
        <CharacterScene />
      </Suspense>
      <HUDFrame />
      <StatusBar />
      <Header />
      <SectionHUD />
      <main className="relative z-10">
        <Hero />
        <Ticker />
        <Manifesto />
        <About />
        <TechMarquee />
        <Services />
        <Capabilities />
        <Work />
        <Recognition />
        <Location />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  )
}

export default App
