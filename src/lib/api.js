import { getSupabase } from '@/lib/supabase'
import { sanitize } from '@/lib/validate'

async function insert(table, row) {
  try {
    const sb = await getSupabase()
    if (!sb) return { ok: false, skipped: true }
    const { error } = await sb.from(table).insert(row) // return=minimal: needs insert permission only
    return { ok: !error, error, skipped: false, duplicate: error?.code === '23505' }
  } catch (error) { return { ok: false, error } }
}

export const createOrder = (o) => insert('orders', {
  name: sanitize(o.name, 120), phone: sanitize(o.phone, 30), email: sanitize(o.email, 200), product_name: sanitize(o.product, 200),
  quantity_text: sanitize(o.quantity, 200), collection: sanitize(o.delivery, 100), notes: sanitize(o.notes, 1000, { multiline: true }),
})
export const createEnquiry = (d) => insert('enquiries', {
  name: sanitize(d.name, 120), phone: sanitize(d.phone, 30), email: sanitize(d.email, 200), customer_type: sanitize(d.customer_type, 100), message: sanitize(d.message, 2000, { multiline: true }),
})
export const subscribe = async (email) => {
  const r = await insert('subscribers', { email: sanitize(email, 200).toLowerCase() })
  return r.duplicate ? { ok: true } : r // already subscribed counts as success
}
export const createBooking = (b) => insert('bookings', {
  name: sanitize(b.name, 120), phone: sanitize(b.phone, 30), email: sanitize(b.email, 200), purpose: sanitize(b.purpose, 100),
  booking_date: b.date, slot: b.slot, people: Math.min(Math.max(parseInt(b.people, 10) || 1, 1), 50), notes: sanitize(b.notes, 1000, { multiline: true }),
})

export async function getSlotCounts(date) {
  const sb = await getSupabase()
  if (!sb) return null
  const { data, error } = await sb.rpc('slot_counts', { d: date })
  return error ? null : Object.fromEntries(data.map((r) => [r.slot, Number(r.taken)]))
}

export async function fetchProducts() {
  const sb = await getSupabase()
  if (!sb) return null
  const { data, error } = await sb.from('products').select('*').eq('active', true).order('sort')
  return error || !data?.length ? null : data
}
