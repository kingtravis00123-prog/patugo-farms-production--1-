import { useEffect, useState } from 'react'
import { CalendarCheck } from 'lucide-react'
import PageHeader from '@/components/sections/PageHeader'
import AnimatedButton from '@/components/motion/AnimatedButton'
import Field from '@/components/ui/Field'
import Social from '@/components/ui/Social'
import { site, waLink } from '@/data/site'
import { createBooking, getSlotCounts } from '@/lib/api'
import { hasBackend } from '@/lib/supabase'
import { validate } from '@/lib/validate'
import { trackEvent } from '@/lib/tracking'
import { cn } from '@/lib/utils'

const SLOTS = ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00']
const CAPACITY = 3
const purposes = ['Farm visit', 'Fish or fingerling pickup', 'Farmer training', 'Farm consultancy', 'Business meeting (restaurant or wholesale)']
const label12 = (s) => { const h = Number(s.slice(0, 2)); return `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? 'pm' : 'am'}` }
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const rules = {
  name: { label: 'Your name', required: true, max: 120 },
  phone: { label: 'Phone number', required: true, type: 'phone', max: 30 },
  email: { label: 'Email', type: 'email', max: 200 },
  purpose: { label: 'Purpose', required: true, max: 100 },
  notes: { label: 'Notes', max: 1000, multiline: true },
}

/** Farm visit and appointment booking. With a backend it checks live availability; without one it sends the request by WhatsApp. */
export default function Book() {
  const [today] = useState(() => new Date())
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState('')
  const [counts, setCounts] = useState({})
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle')
  const [message, setMessage] = useState('')
  const [confirmed, setConfirmed] = useState(null)

  const min = iso(today)
  const max = iso(new Date(today.getTime() + 60 * 864e5))
  const closed = date && new Date(`${date}T12:00:00`).getDay() === 0

  useEffect(() => {
    if (!date || closed || !hasBackend) return
    let alive = true
    getSlotCounts(date).then((c) => { if (alive) setCounts(c || {}) })
    return () => { alive = false }
  }, [date, closed])

  const submit = async (e) => {
    e.preventDefault()
    const { values: v, errors: errs, ok } = validate({ ...Object.fromEntries(new FormData(e.target)) }, rules)
    if (!date) errs.date = 'Choose a date.'
    else if (closed) errs.date = 'We are closed on Sundays. Please pick Monday to Saturday.'
    if (!slot && !errs.date) errs.slot = 'Choose a time.'
    setErrors(errs)
    if (!ok || errs.date || errs.slot) return
    const people = Number(new FormData(e.target).get('people')) || 1
    const summary = `${v.purpose} on ${date} at ${label12(slot)} for ${people} ${people === 1 ? 'person' : 'people'}`
    setState('sending'); setMessage('')
    if (hasBackend) {
      const r = await createBooking({ ...v, date, slot, people })
      if (!r.ok) {
        setState('idle')
        setMessage(/full/i.test(r.error?.message || '') ? 'Sorry, that time was just taken. Please choose another.' : (r.error?.message || 'We could not save your booking. Please try again or message us on WhatsApp.'))
        getSlotCounts(date).then((c) => setCounts(c || {}))
        return
      }
    }
    trackEvent('booking', { purpose: v.purpose })
    setConfirmed({ summary, name: v.name, phone: v.phone, saved: hasBackend })
    setState('done')
  }

  if (state === 'done' && confirmed) {
    const text = `Hello Patugo Farms, I have booked: ${confirmed.summary}. Name: ${confirmed.name}. Phone: ${confirmed.phone}.`
    return (
      <>
        <PageHeader title="Booking request received" />
        <section className="mx-auto max-w-2xl px-5 py-20 text-center">
          <CalendarCheck className="mx-auto h-14 w-14 text-patugo" aria-hidden="true" />
          <p className="mt-4 text-2xl font-bold text-pond">{confirmed.summary}</p>
          <p className="mx-auto mt-3 text-lg">{confirmed.saved ? 'We will confirm your booking by phone or WhatsApp.' : 'Send this to us on WhatsApp and we will confirm your booking.'}</p>
          <AnimatedButton href={waLink(text)} target="_blank" rel="noreferrer" variant="green" className="mt-8"><Social name="whatsapp" className="h-5 w-5" /> Confirm on WhatsApp</AnimatedButton>
        </section>
      </>
    )
  }

  return (
    <>
      <PageHeader title="Book a farm visit" intro={`Visit the farm, collect your fish or fingerlings, join a training session or meet us for business. Open ${site.hours[0].days}, ${site.hours[0].time}.`} />
      <section className="mx-auto max-w-2xl px-5 py-20">
        <form onSubmit={submit} noValidate className="space-y-6 rounded-3xl bg-white p-8 shadow-sm" aria-label="Booking form">
          <Field as="select" label="What would you like to do?" name="purpose" error={errors.purpose}>{purposes.map((p) => <option key={p}>{p}</option>)}</Field>
          <Field label="Date" name="date" type="date" min={min} max={max} value={date} onChange={(e) => { setDate(e.target.value); setSlot('') }} error={errors.date} />
          <fieldset>
            <legend className="font-semibold">Time</legend>
            {!date || closed ? <p className="mt-2 text-ink/70">{closed ? 'We are closed on Sundays.' : 'Choose a date to see times.'}</p> : (
              <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5" role="radiogroup" aria-label="Available times">
                {SLOTS.map((s) => {
                  const full = (counts[s] || 0) >= CAPACITY
                  return <button type="button" key={s} role="radio" aria-checked={slot === s} disabled={full} onClick={() => setSlot(s)}
                    className={cn('min-h-12 rounded-2xl border-2 px-2 font-semibold transition', slot === s ? 'border-patugo bg-patugo text-white' : 'border-pond/15 hover:border-patugo', full && 'cursor-not-allowed bg-mist/60 text-ink/40 line-through')}>{label12(s)}</button>
                })}
              </div>
            )}
            {errors.slot && <p role="alert" className="mt-1 text-sm font-semibold text-red-700">{errors.slot}</p>}
          </fieldset>
          <Field label="Number of people" name="people" type="number" min="1" max="50" defaultValue="1" />
          <Field label="Your name" name="name" error={errors.name} autoComplete="name" required />
          <Field label="Phone number" name="phone" type="tel" error={errors.phone} autoComplete="tel" required />
          <Field label="Email (optional, for confirmation)" name="email" type="email" error={errors.email} autoComplete="email" />
          <Field as="textarea" label="Anything we should know?" name="notes" rows={3} />
          {message && <p role="alert" className="rounded-2xl bg-red-100 p-3 font-semibold text-red-800">{message}</p>}
          <AnimatedButton type="submit" variant="green" className="w-full" disabled={state === 'sending'}>{state === 'sending' ? 'Booking…' : 'Request booking'}</AnimatedButton>
        </form>
      </section>
    </>
  )
}
