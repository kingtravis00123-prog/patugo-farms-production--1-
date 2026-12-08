import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { useConsent, setConsent } from '@/lib/consent'
import { cn } from '@/lib/utils'

function Toggle({ id, label, text, checked, onChange, locked }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl bg-white/10 p-4">
      <div><label htmlFor={id} className="font-semibold">{label}</label><p className="text-sm text-white/75">{text}</p></div>
      <input id={id} type="checkbox" role="switch" checked={checked} disabled={locked} onChange={(e) => onChange(e.target.checked)} className="mt-1 h-6 w-11 shrink-0 accent-amber" />
    </div>
  )
}

/** Cookie consent: shown until the visitor chooses; reopened from the footer "Cookie settings" link. */
export default function CookieConsent() {
  const consent = useConsent()
  const [reopened, setReopened] = useState(false)
  const [custom, setCustom] = useState(false)
  const [prefs, setPrefs] = useState({ analytics: false, marketing: false })
  const visible = consent === null || reopened

  useEffect(() => {
    const open = () => { setReopened(true); setCustom(true); setPrefs({ analytics: !!consent?.analytics, marketing: !!consent?.marketing }) }
    window.addEventListener('patugo:cookie-settings', open)
    return () => window.removeEventListener('patugo:cookie-settings', open)
  }, [consent])

  const choose = (c) => { setConsent(c); setReopened(false); setCustom(false) }

  return (
    <AnimatePresence>
      {visible && (
        <motion.section role="dialog" aria-label="Cookie preferences" initial={{ y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 120, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          className="fixed inset-x-3 bottom-3 z-[80] mx-auto max-w-2xl rounded-3xl bg-pond p-6 text-white shadow-2xl sm:bottom-5">
          <p className="text-lg font-bold">Your privacy choices</p>
          <p className="mt-1 text-white/85">We use essential storage to run the site. With your permission we also use analytics and advertising cookies to understand visits and measure our adverts. See our <Link to="/privacy" className="underline">privacy policy</Link>.</p>
          {custom && (
            <div className="mt-4 space-y-3">
              <Toggle id="ck-essential" label="Essential" text="Needed for the site to work. Always on." checked locked onChange={() => {}} />
              <Toggle id="ck-analytics" label="Analytics" text="Counts visits so we can improve the site." checked={prefs.analytics} onChange={(v) => setPrefs({ ...prefs, analytics: v })} />
              <Toggle id="ck-marketing" label="Marketing" text="Lets Google, Meta and TikTok measure our adverts." checked={prefs.marketing} onChange={(v) => setPrefs({ ...prefs, marketing: v })} />
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={() => choose({ analytics: true, marketing: true })} className="min-h-12 rounded-full bg-amber px-6 font-semibold text-pond">Accept all</button>
            <button onClick={() => choose({ analytics: false, marketing: false })} className="min-h-12 rounded-full border border-white/50 px-6 font-semibold">Reject non-essential</button>
            {custom
              ? <button onClick={() => choose(prefs)} className="min-h-12 rounded-full border border-white/50 px-6 font-semibold">Save choices</button>
              : <button onClick={() => setCustom(true)} className={cn('min-h-12 rounded-full px-4 font-semibold underline')}>Choose</button>}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  )
}
