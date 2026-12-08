/**
 * Sends contact and newsletter submissions. Order of preference:
 * 1) Supabase (stored in the admin dashboard)  2) VITE_FORM_ENDPOINT (e.g. Formspree)  3) the visitor's email app.
 */
import { site } from '@/data/site'
import { createEnquiry, subscribe } from '@/lib/api'
import { hasBackend } from '@/lib/supabase'
import { trackEvent } from '@/lib/tracking'

export async function submitForm(data, kind = 'enquiry') {
  if (data._gotcha) return true // honeypot: bots fill the hidden field
  let ok = false
  if (hasBackend) ok = (kind === 'newsletter' ? await subscribe(data.email) : await createEnquiry(data)).ok
  if (!ok) {
    const endpoint = import.meta.env.VITE_FORM_ENDPOINT
    if (endpoint) {
      try { ok = (await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })).ok } catch { ok = false }
    } else {
      const { _subject = 'Website enquiry', _gotcha, ...rest } = data
      void _gotcha
      const body = Object.entries(rest).map(([k, v]) => `${k}: ${v}`).join('\n')
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(_subject)}&body=${encodeURIComponent(body)}`
      ok = true
    }
  }
  if (ok) trackEvent('lead', { form: kind })
  return ok
}
