import { useCallback, useEffect, useRef, useState } from 'react'
import { AboutBeat, DomeBeat } from './story/beats/AboutDome'
import Capabilities from './story/beats/Capabilities'
import Experience from './story/beats/Experience'
import Hero from './story/beats/Hero'
import { Collaborations, ManifestoA, ManifestoB } from './story/beats/Manifesto'
import Works from './story/beats/Works'
import ContactDrawer from './story/ContactDrawer'
import Dossier from './story/Dossier'
import { lockScroll, startEngine } from './story/engine'
import { BottomNav, Frame, Readouts, TopBar } from './story/Hud'
import Loader from './story/Loader'
import { TOTAL_VH } from './story/scenes'
import Stage from './story/Stage'

function useAudio() {
  const ambient = useRef<HTMLAudioElement | null>(null)
  const sfx = useRef<HTMLAudioElement | null>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    ambient.current = Object.assign(new Audio('/media/ambient.m4a'), { loop: true, volume: 0.35 })
    sfx.current = Object.assign(new Audio('/media/poweron.m4a'), { volume: 0.6 })
    return () => ambient.current?.pause()
  }, [])
  const start = useCallback(() => {
    setOn(true)
    sfx.current?.play().catch(() => {})
    ambient.current?.play().catch(() => setOn(false))
  }, [])
  const toggle = useCallback(() => {
    setOn((v) => {
      if (v) ambient.current?.pause()
      else ambient.current?.play().catch(() => {})
      return !v
    })
  }, [])
  return { on, start, toggle }
}

export default function App() {
  const [entered, setEntered] = useState(false)
  const [dossier, setDossier] = useState(false)
  const [contact, setContact] = useState(false)
  const audio = useAudio()

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    return startEngine()
  }, [])

  useEffect(() => {
    lockScroll(!entered || dossier || contact)
  }, [entered, dossier, contact])

  const enter = () => {
    window.dispatchEvent(new Event('story:enter'))
    audio.start()
    setTimeout(() => setEntered(true), 350)
  }

  return (
    <div id="top" className="bg-black text-text">
      <Stage />

      {/* everything on screen is pinned; this spacer is what you scroll through */}
      <div aria-hidden="true" style={{ height: `${TOTAL_VH}vh` }} />

      <main className="fixed inset-0 z-10 pointer-events-none [&_button]:pointer-events-auto [&_a]:pointer-events-auto">
        <Hero entered={entered} />
        <ManifestoA />
        <ManifestoB />
        <Collaborations />
        <AboutBeat onOpen={() => setDossier(true)} />
        <DomeBeat />
        <Works />
        <Capabilities />
        <Experience onConnect={() => setContact(true)} />
      </main>

      <Frame />
      <TopBar audioOn={audio.on} onAudio={audio.toggle} />
      <Readouts />
      <BottomNav onContact={() => setContact(true)} contactOpen={contact} />

      <Dossier open={dossier} onClose={() => setDossier(false)} />
      <ContactDrawer open={contact} onClose={() => setContact(false)} />
      <Loader onEnter={enter} />
    </div>
  )
}
