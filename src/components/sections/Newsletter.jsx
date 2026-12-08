import { useState } from 'react'
import { submitForm } from '@/lib/forms'
import { validate } from '@/lib/validate'
import AnimatedButton from '@/components/motion/AnimatedButton'

export default function Newsletter() {
  const [state, setState] = useState('idle')
  const [error, setError] = useState('')
  const onSubmit = async (e) => {
    e.preventDefault()
    const raw = Object.fromEntries(new FormData(e.target))
    const { values, errors } = validate(raw, { email: { label: 'Email', required: true, type: 'email', max: 200 } })
    setError(errors.email || '')
    if (errors.email) return
    setState('sending')
    const ok = await submitForm({ email: values.email, _gotcha: raw._gotcha, _subject: 'Newsletter signup' }, 'newsletter')
    setState(ok ? 'done' : 'error')
  }
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3 sm:flex-row" aria-label="Newsletter signup">
      <label className="sr-only" htmlFor="nl-email">Email address</label>
      <input id="nl-email" name="email" type="email" placeholder="Your email address" aria-invalid={error ? 'true' : undefined} className="min-h-12 flex-1 rounded-full border-2 border-white/30 bg-white/10 px-5 text-white placeholder:text-white/60 focus:border-amber focus:outline-none" />
      <input name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <AnimatedButton type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Get farm updates'}</AnimatedButton>
      <p role="status" className="text-sm text-white/90 sm:basis-full">{error}{state === 'done' && 'Thank you. You are on the list.'}{state === 'error' && 'That did not go through. Please try again or message us on WhatsApp.'}</p>
    </form>
  )
}
