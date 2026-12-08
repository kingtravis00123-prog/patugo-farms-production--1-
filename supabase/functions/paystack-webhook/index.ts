// Paystack calls this when a payment succeeds. Deploy with: supabase functions deploy paystack-webhook --no-verify-jwt
// Then set the URL in Paystack: Settings > API Keys & Webhooks > Webhook URL.
import { createClient } from 'npm:@supabase/supabase-js@2'

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')

Deno.serve(async (req) => {
  const raw = await req.text()
  const secret = new TextEncoder().encode(Deno.env.get('PAYSTACK_SECRET_KEY')!)
  const key = await crypto.subtle.importKey('raw', secret, { name: 'HMAC', hash: 'SHA-512' }, false, ['sign'])
  const expected = hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(raw)))
  const given = req.headers.get('x-paystack-signature') ?? ''
  // Constant-time compare. Anything not signed by Paystack is rejected.
  let diff = expected.length ^ given.length
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ (given.charCodeAt(i) || 0)
  if (diff !== 0) return new Response('Invalid signature', { status: 401 })

  const event = JSON.parse(raw)
  if (event.event === 'charge.success') {
    const { reference, amount, currency, channel } = event.data
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: order } = await admin.from('orders').select('id,total,status').eq('payment_reference', reference).maybeSingle()
    // Only mark paid when the amount and currency match what we asked for.
    if (order && currency === 'NGN' && Math.round(Number(order.total) * 100) === amount && order.status !== 'paid') {
      await admin.from('orders').update({ status: 'paid', paid_at: new Date().toISOString(), payment_channel: channel }).eq('id', order.id)
    } else if (order) console.error('Payment mismatch', { reference, amount, currency })
  }
  return new Response('ok') // always 200 so Paystack stops retrying
})
