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

function App() {
  return (
    <div className="min-h-screen bg-bg text-text scanlines">
      <IntroLoader />
      <HUDFrame />
      <StatusBar />
      <Header />
      <SectionHUD />
      <main>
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
      <Footer />
    </div>
  )
}

export default App
