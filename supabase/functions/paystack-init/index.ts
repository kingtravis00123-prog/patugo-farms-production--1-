// Admin-only: creates a Paystack payment link for an order. Deploy: supabase functions deploy paystack-init
import { createClient } from 'npm:@supabase/supabase-js@2'
import { cors, json } from '../_shared/cors.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const url = Deno.env.get('SUPABASE_URL')!
    // 1) Only a signed-in admin may create payment links.
    const asUser = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } })
    const { data: isAdmin } = await asUser.rpc('is_admin')
    if (!isAdmin) return json({ error: 'Not allowed' }, 403)

    const { order_id } = await req.json()
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: order } = await admin.from('orders').select('*').eq('id', order_id).single()
    if (!order) return json({ error: 'Order not found' }, 404)
    if (order.status === 'paid' || order.status === 'completed' || order.status === 'cancelled') return json({ error: `Order is already ${order.status}` }, 400)
    if (!order.total || Number(order.total) <= 0) return json({ error: 'Set the order total first' }, 400)

    const reference = `PTG-${String(order.id).slice(0, 8)}-${Date.now()}`
    // Paystack needs an email. Use the customer's, or the farm's address with a plus tag so receipts reach the farm.
    const email = order.email || (Deno.env.get('NOTIFY_TO') ?? 'patugofarm001@gmail.com').replace('@', `+${String(order.id).slice(0, 8)}@`)
    const res = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: { Authorization: `Bearer ${Deno.env.get('PAYSTACK_SECRET_KEY')}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email, reference, currency: 'NGN', amount: Math.round(Number(order.total) * 100), // kobo
        callback_url: `${Deno.env.get('SITE_URL')}/payment/complete`,
        metadata: { order_id: order.id, customer: order.name, product: order.product_name },
      }),
    })
    const body = await res.json()
    if (!body.status) return json({ error: body.message ?? 'Paystack error' }, 502)
    await admin.from('orders').update({ payment_reference: reference, payment_url: body.data.authorization_url }).eq('id', order.id)
    return json({ url: body.data.authorization_url, reference })
  } catch (e) {
    console.error(e)
    return json({ error: 'Something went wrong' }, 500)
  }
})
