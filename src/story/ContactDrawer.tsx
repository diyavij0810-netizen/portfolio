import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { contact, profile } from '../content'
import { Brackets } from './ui'

type Form = { name: string; email: string; phone: string; company: string; scope: string[]; message: string }
const EMPTY: Form = { name: '', email: '', phone: '', company: '', scope: [], message: '' }

function Field({
  n,
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  n: string
  label: string
  value: string
  onChange: (v: string) => void
  placeholder: string
  type?: string
}) {
  const id = `f-${n}`
  return (
    <div className="relative border border-white/15 p-3">
      <span className="absolute -left-px -top-px h-2 w-2 border-l border-t border-white/50" />
      <span className="absolute -right-px -bottom-px h-2 w-2 border-r border-b border-white/50" />
      <label htmlFor={id} className="flex justify-between font-mono text-[10px] uppercase tracking-widest text-muted">
        <span>
          {n} {label} <span className="text-accent">*</span>
        </span>
        <span>{value ? 'OK' : '--'}</span>
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`> ${placeholder}`}
        required
        className="mt-2 w-full bg-transparent font-mono text-sm text-text placeholder:text-muted/70 outline-none"
      />
    </div>
  )
}

export default function ContactDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [f, setF] = useState<Form>(EMPTY)
  const [copied, setCopied] = useState(false)
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }))

  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])

  const filled = [f.name, f.email, f.phone, f.company, f.scope.length ? 'x' : '', f.message].filter(Boolean).length
  const ready = filled === 6

  const send = (e: React.FormEvent) => {
    e.preventDefault()
    if (!ready) return
    const subject = `Brief — ${f.scope.join(', ')} — ${f.company}`
    const body = [`Name: ${f.name}`, `Email: ${f.email}`, `Phone: ${f.phone}`, `Company: ${f.company}`, `Scope: ${f.scope.join(', ')}`, '', f.message].join('\n')
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[85] bg-black/50"
          />
          <motion.aside
            key="drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
            className="fixed right-0 top-0 z-[90] flex h-full w-full md:w-[min(720px,52vw)] flex-col border-l border-white/15 bg-[#060607]"
            role="dialog"
            aria-modal="true"
            aria-label={`Contact ${profile.name}`}
          >
            <div className="flex items-center justify-between px-6 md:px-8 pt-6 font-mono text-[10px] uppercase tracking-widest text-muted">
              <span>
                <span className="text-accent">●</span> Brief // 06 fields, all required
              </span>
              <button onClick={onClose} className="text-accent">
                <Brackets size={6} className="px-2 py-1">Close</Brackets>
              </button>
            </div>

            <form onSubmit={send} data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-6 md:px-8 pb-6">
              <h2 className="mt-10 display-white text-3xl md:text-5xl leading-none">{contact.title}</h2>
              <p className="mt-6 max-w-lg text-sm text-text/75 leading-relaxed">
                {contact.intro}{' '}
                <a className="text-accent underline underline-offset-4" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>{' '}
                or on{' '}
                <a className="text-accent underline underline-offset-4" href={profile.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
                .
              </p>

              <p className="mt-10 mb-3 font-mono text-[10px] uppercase tracking-widest text-muted">
                <span className="text-accent">A</span> General information
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                <Field n="01" label="Name" value={f.name} onChange={(v) => set('name', v)} placeholder="Your full name" />
                <Field n="02" label="Email" type="email" value={f.email} onChange={(v) => set('email', v)} placeholder="name@company.com" />
                <Field n="03" label="Phone" type="tel" value={f.phone} onChange={(v) => set('phone', v.replace(/[^\d+ ]/g, ''))} placeholder="Numbers only" />
                <Field n="04" label="Company" value={f.company} onChange={(v) => set('company', v)} placeholder="Company or organisation" />
              </div>

              <p className="mt-10 mb-3 font-mono text-[10px] uppercase tracking-widest text-muted">
                <span className="text-accent">B</span> Opportunity details
              </p>
              <fieldset className="border border-white/15 p-3">
                <legend className="sr-only">Role scope</legend>
                <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
                  05 Role scope <span className="text-accent">*</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {contact.scopes.map((s, i) => {
                    const on = f.scope.includes(s)
                    return (
                      <button
                        type="button"
                        key={s}
                        onClick={() => set('scope', on ? f.scope.filter((x) => x !== s) : [...f.scope, s])}
                        aria-pressed={on}
                        className={`border px-3 py-2 font-mono text-[11px] uppercase tracking-wider transition-colors ${on ? 'border-accent bg-accent/15 text-accent' : 'border-white/15 text-text/80 hover:border-white/40'}`}
                      >
                        <span className="mr-2 text-muted">{String(i + 1).padStart(2, '0')}</span>
                        {s}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
              <div className="mt-3 border border-white/15 p-3">
                <label htmlFor="f-06" className="font-mono text-[10px] uppercase tracking-widest text-muted">
                  06 Message <span className="text-accent">*</span>
                </label>
                <textarea
                  id="f-06"
                  rows={4}
                  required
                  value={f.message}
                  onChange={(e) => set('message', e.target.value)}
                  placeholder="> The role, the team, and what needs fixing first"
                  className="mt-2 w-full resize-none bg-transparent font-mono text-sm text-text placeholder:text-muted/70 outline-none"
                />
              </div>

              {/* footer */}
              <footer className="mt-16 border-t border-white/15 pt-8 text-sm" aria-label="Footer">
                <p className="font-display font-black text-xl">{profile.wordmark}</p>
                <p className="mt-1 text-text/70">{contact.footer.line}</p>
                <div className="mt-6 grid grid-cols-3 gap-6 font-mono text-[11px] uppercase tracking-widest">
                  <div>
                    <p className="text-muted mb-2">Sitemap</p>
                    {contact.footer.sitemap.map((s) => (
                      <p key={s} className="text-text/80">{s}</p>
                    ))}
                  </div>
                  <div>
                    <p className="text-muted mb-2">Connect</p>
                    <a className="block text-text/80 hover:text-accent" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
                    <a className="block text-text/80 hover:text-accent" href={`tel:${profile.phone.replace(/\s/g, '')}`}>Phone</a>
                  </div>
                  <div>
                    <p className="text-muted mb-2">Based</p>
                    {contact.footer.based.map((s) => (
                      <p key={s} className="text-text/80 normal-case tracking-normal">{s}</p>
                    ))}
                  </div>
                </div>
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-muted">© {new Date().getFullYear()} {profile.name}</p>
                  <button type="button" onClick={copy} className="font-mono text-[11px] uppercase tracking-widest text-accent hover:underline">
                    {copied ? 'Copied ✓' : `Copy ${profile.email}`}
                  </button>
                </div>
              </footer>
            </form>

            <div className="flex items-center justify-between gap-4 border-t border-white/15 px-6 md:px-8 py-4">
              <div className="font-mono text-[10px] uppercase tracking-widest">
                <p>
                  <span className="text-accent">{String(filled).padStart(2, '0')}</span>/06
                </p>
                <p className="text-muted">{ready ? 'Ready to send' : 'Awaiting input'}</p>
              </div>
              <div className="hidden sm:flex flex-1 gap-1">
                {Array.from({ length: 6 }).map((_, i) => (
                  <span key={i} className={`h-1 flex-1 ${i < filled ? 'bg-accent' : 'bg-white/15'}`} />
                ))}
              </div>
              <button
                onClick={send}
                disabled={!ready}
                className={`font-display font-extrabold uppercase tracking-wide ${ready ? 'text-accent' : 'text-muted cursor-not-allowed'}`}
              >
                <Brackets size={7} className="px-3 py-2">Send brief »</Brackets>
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
