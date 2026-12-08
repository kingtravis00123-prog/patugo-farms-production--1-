// Email, CRM and newsletter sync. Deploy with: supabase functions deploy notify --no-verify-jwt
// Trigger it from Supabase: Database > Webhooks, one per table (orders, enquiries, bookings, subscribers), event INSERT,
// type "Supabase Edge Functions" or HTTP, header  x-webhook-secret: <your WEBHOOK_SECRET>.

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
const env = (k: string) => Deno.env.get(k)
const FARM_PHONES = '09034296519 / 07077463224'

async function sendEmail(to: string, subject: string, html: string, replyTo?: string) {
  const key = env('RESEND_API_KEY')
  if (!key || !to) return
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env('FROM_EMAIL') ?? 'Patugo Farms <onboarding@resend.dev>', to: [to], subject, html, reply_to: replyTo }),
  })
  if (!res.ok) console.error('Resend error', res.status, await res.text())
}

const rows = (o: Record<string, unknown>) => Object.entries(o).filter(([, v]) => v !== '' && v != null)
  .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#555">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`).join('')

Deno.serve(async (req) => {
  if (req.headers.get('x-webhook-secret') !== env('WEBHOOK_SECRET')) return new Response('Unauthorized', { status: 401 })
  const { type, table, record } = await req.json()
  if (type !== 'INSERT' || !record) return new Response('ignored')
  const owner = env('NOTIFY_TO') ?? 'patugofarm001@gmail.com'

  const kinds: Record<string, { subject: string; fields: Record<string, unknown>; customerSubject?: string; customerText?: string }> = {
    orders: { subject: `New order: ${record.product_name} x ${record.quantity_text}`, fields: { Name: record.name, Phone: record.phone, Email: record.email, Product: record.product_name, Quantity: record.quantity_text, Collection: record.collection, Notes: record.notes },
      customerSubject: 'We received your order', customerText: `Thank you, ${esc(record.name)}. We received your order for ${esc(record.product_name)} (${esc(record.quantity_text)}) and will contact you shortly to confirm the price and collection.` },
    enquiries: { subject: `New enquiry from ${record.name}`, fields: { Name: record.name, Phone: record.phone, Email: record.email, Type: record.customer_type, Message: record.message },
      customerSubject: 'We received your message', customerText: `Thank you, ${esc(record.name)}. We received your message and will reply soon.` },
    bookings: { subject: `New booking: ${record.purpose} on ${record.booking_date} at ${record.slot}`, fields: { Name: record.name, Phone: record.phone, Email: record.email, Purpose: record.purpose, Date: record.booking_date, Time: record.slot, People: record.people, Notes: record.notes },
      customerSubject: 'Your visit request', customerText: `Thank you, ${esc(record.name)}. We received your request for ${esc(record.purpose)} on ${esc(record.booking_date)} at ${esc(record.slot)}. We will confirm it by phone or WhatsApp.` },
    subscribers: { subject: 'New newsletter subscriber', fields: { Email: record.email }, customerSubject: 'Welcome to Patugo Farms', customerText: 'Thank you for subscribing. We will share farm news and fish-farming tips.' },
  }
  const k = kinds[table]
  if (!k) return new Response('ignored')

  // 1) Email the farm
  await sendEmail(owner, k.subject, `<h2>${esc(k.subject)}</h2><table>${rows(k.fields)}</table>`, record.email || undefined)
  // 2) Confirmation email to the customer (only if they gave an email)
  if (record.email && k.customerSubject) {
    await sendEmail(record.email, k.customerSubject, `<p>${k.customerText}</p><p>Patugo Farms Ltd<br>${esc(FARM_PHONES)}<br>No 4 Rumuebekwe Estate, Port Harcourt<br>Mon to Sat, 7:00am to 5:00pm</p>`)
  }
  // 3) Newsletter: add to Brevo list (set BREVO_API_KEY and BREVO_LIST_ID)
  if (table === 'subscribers' && env('BREVO_API_KEY')) {
    const r = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST', headers: { 'api-key': env('BREVO_API_KEY')!, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: record.email, listIds: [Number(env('BREVO_LIST_ID') ?? 2)], updateEnabled: true }),
    })
    if (!r.ok) console.error('Brevo error', r.status, await r.text())
  }
  // 4) CRM: forward every new lead as JSON to a Zapier / Make / HubSpot / Zoho webhook URL
  if (env('CRM_WEBHOOK_URL') && table !== 'subscribers') {
    const r = await fetch(env('CRM_WEBHOOK_URL')!, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source: 'patugo-website', type: table, ...record }) })
    if (!r.ok) console.error('CRM webhook error', r.status)
  }
  return new Response('ok')
})
