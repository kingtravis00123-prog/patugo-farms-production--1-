import { useState } from 'react'
import { Phone, Mail, MapPin, Clock } from 'lucide-react'
import PageHeader from '@/components/sections/PageHeader'
import AnimatedButton from '@/components/motion/AnimatedButton'
import Field from '@/components/ui/Field'
import Social from '@/components/ui/Social'
import { submitForm } from '@/lib/forms'
import { validate } from '@/lib/validate'
import { trackEvent } from '@/lib/tracking'
import { site, waLink } from '@/data/site'

const rules = {
  name: { label: 'Your name', required: true, max: 120 },
  phone: { label: 'Phone number', required: true, type: 'phone', max: 30 },
  email: { label: 'Email', type: 'email', max: 200 },
  customer_type: { label: 'Customer type', max: 100 },
  message: { label: 'Message', required: true, min: 5, max: 2000, multiline: true },
}

export default function Contact() {
  const [state, setState] = useState('idle')
  const [errors, setErrors] = useState({})
  const onSubmit = async (e) => {
    e.preventDefault()
    const form = e.target
    const raw = Object.fromEntries(new FormData(form))
    const { values, errors: errs, ok } = validate(raw, rules)
    setErrors(errs)
    if (!ok) return
    setState('sending')
    const sent = await submitForm({ ...values, _gotcha: raw._gotcha, _subject: 'Website enquiry' })
    setState(sent ? 'done' : 'error')
    if (sent) form.reset()
  }
  return (
    <>
      <PageHeader title="Contact us" intro="Call, message us on WhatsApp, send an enquiry or visit the farm." />
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2">
        <div className="space-y-6">
          <ul className="space-y-5 text-lg">
            <li className="flex gap-4"><Phone className="mt-1 text-patugo" />{site.phones.map((p) => <a key={p} href={`tel:${p}`} className="mr-3 font-semibold hover:text-patugo">{p}</a>)}</li>
            <li className="flex gap-4"><Mail className="mt-1 text-patugo" /><a href={`mailto:${site.email}`} className="break-all font-semibold hover:text-patugo">{site.email}</a></li>
            <li className="flex gap-4"><MapPin className="mt-1 shrink-0 text-patugo" />{site.address}</li>
            <li className="flex gap-4"><Clock className="mt-1 shrink-0 text-patugo" /><span>{site.hours.map((h) => <span key={h.days} className="block">{h.days}: {h.time}</span>)}</span></li>
          </ul>
          <div className="flex flex-wrap gap-3">
            <AnimatedButton href={waLink()} target="_blank" rel="noreferrer" variant="green" onClick={() => trackEvent('whatsapp')}><Social name="whatsapp" className="h-5 w-5" /> Chat on WhatsApp</AnimatedButton>
            <AnimatedButton to="/book" variant="primary">Book a farm visit</AnimatedButton>
          </div>
          <iframe title="Patugo Farms location map" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full rounded-3xl border-0"
            src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&output=embed`} />
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-3xl bg-white p-8 shadow-sm" aria-label="Contact form">
          <h2 className="text-3xl font-extrabold text-pond">Send an enquiry</h2>
          <Field label="Your name" name="name" error={errors.name} autoComplete="name" required />
          <Field label="Phone number" name="phone" type="tel" error={errors.phone} autoComplete="tel" required />
          <Field label="Email (optional)" name="email" type="email" error={errors.email} autoComplete="email" />
          <Field as="select" label="I am a" name="customer_type"><option>Household buyer</option><option>Restaurant</option><option>Wholesaler or distributor</option><option>Fish farmer</option><option>Other</option></Field>
          <Field as="textarea" label="Message" name="message" rows={5} error={errors.message} required />
          <input name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <AnimatedButton type="submit" variant="green" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send enquiry'}</AnimatedButton>
          <p role="status" className="font-semibold">{state === 'done' && 'Thank you. We will get back to you soon.'}{state === 'error' && 'That did not send. Please call us or use WhatsApp.'}</p>
        </form>
      </section>
    </>
  )
}
