import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

const nowIso = new Date().toISOString()
const tomorrow = (() => { const d = new Date(Date.now() + 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })()
const db = vi.hoisted(() => ({}))
Object.assign(db, {
  admins: [{ user_id: 'u1' }],
  orders: [
    { id: 'o1', created_at: nowIso, name: 'Ada Obi', phone: '08031234567', email: '', product_name: 'Table-size catfish', quantity_text: '50 kg', collection: 'Pickup at farm', notes: '', status: 'paid', total: 50000, paid_at: nowIso, payment_channel: 'card' },
    { id: 'o2', created_at: nowIso, name: 'Chidi Eze', phone: '07077463224', email: 'c@e.com', product_name: 'Catfish fingerlings', quantity_text: '500', collection: 'Pickup at farm', notes: 'Early please', status: 'new', total: null },
  ],
  bookings: [{ id: 'b1', created_at: nowIso, name: 'Ngozi', phone: '08051112222', email: '', purpose: 'Farm visit', booking_date: '__TOMORROW__', slot: '10:00', people: 2, notes: '', status: 'pending' }],
  enquiries: [{ id: 'e1', created_at: nowIso, name: 'Tunde', phone: '08099998888', email: '', customer_type: 'Restaurant', message: 'Weekly supply please', status: 'new' }],
  subscribers: [{ id: 's1', created_at: nowIso, email: 'sub@example.com' }],
  products: [
    { id: 'p1', category: 'table', name: 'Table-size catfish', description: '', unit: 'per kg', price: 4500, quantity: 3, in_stock: true, active: true, image_url: '', sort: 1 },
    { id: 'p2', category: 'smoked', name: 'Smoked catfish', description: '', unit: 'per pack', price: null, quantity: null, in_stock: false, active: true, image_url: '', sort: 2 },
  ],
})
db.bookings[0].booking_date = tomorrow

vi.mock('@/lib/supabase', () => {
  const builder = (table) => {
    const rows = () => db[table] ?? []
    const b = {
      select: () => b, order: () => b, eq: () => b, update: () => b, delete: () => b,
      insert: async () => ({ error: null }),
      maybeSingle: async () => ({ data: rows()[0] ?? null, error: null }),
      then: (resolve) => resolve({ data: rows(), error: null, count: rows().length }),
    }
    return b
  }
  const client = {
    from: builder, rpc: async () => ({ data: [] }),
    functions: { invoke: vi.fn(async () => ({ data: { url: 'https://paystack.test/pay' }, error: null })) },
    auth: {
      getSession: async () => ({ data: { session: { user: { id: 'u1', email: 'owner@patugo.test' } } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signOut: vi.fn(), updateUser: vi.fn(async () => ({ error: null })),
    },
  }
  return { hasBackend: true, getSupabase: async () => client }
})

import App from '@/App'

const openAdmin = async () => {
  render(<MemoryRouter initialEntries={['/admin']}><App /></MemoryRouter>)
  return screen.findByRole('navigation', { name: 'Admin' })
}
const tab = (nav, name) => fireEvent.click(within(nav).getByRole('button', { name: new RegExp(`^${name}`) }))

describe('admin dashboard (mock database)', () => {
  it('signs in an admin and shows computed KPIs on the overview', async () => {
    await openAdmin()
    expect(await screen.findByText('₦50,000')).toBeTruthy()           // paid revenue from fixture
    expect(screen.getByText('Order pipeline')).toBeTruthy()
    expect(screen.getByText('Stock alerts')).toBeTruthy()
    expect(screen.getByText(/Smoked catfish/)).toBeTruthy()           // out of stock alert
  })

  it('every tab renders its data', async () => {
    const nav = await openAdmin()
    tab(nav, 'Orders');    expect(await screen.findByText(/Ada Obi/)).toBeTruthy()
    tab(nav, 'Bookings');  expect(await screen.findByText('Ngozi')).toBeTruthy()
    tab(nav, 'Products');  expect(await screen.findByText('Smoked catfish')).toBeTruthy()
    tab(nav, 'Enquiries'); expect(await screen.findByText('Weekly supply please')).toBeTruthy()
    tab(nav, 'Customers'); expect(await screen.findByText('sub@example.com')).toBeTruthy()
    tab(nav, 'Settings');  expect(await screen.findByText('owner@patugo.test')).toBeTruthy()
  })

  it('orders can be searched and expanded, and offer a payment link when a total is set', async () => {
    const nav = await openAdmin()
    tab(nav, 'Orders')
    fireEvent.change(await screen.findByLabelText('Search name, phone or product'), { target: { value: 'chidi' } })
    expect(screen.queryByText(/Ada Obi/)).toBeNull()
    fireEvent.change(screen.getByLabelText('Search name, phone or product'), { target: { value: '' } })
    fireEvent.click((await screen.findByText(/Ada Obi/)).closest('button'))
    expect(await screen.findByText(/Paid on/)).toBeTruthy()           // paid order shows payment info
    fireEvent.click(screen.getByText(/Chidi Eze/).closest('button'))
    expect(await screen.findByText(/Enter the order total first/)).toBeTruthy() // no total yet, no payment link
  })

  it('creates a Paystack link through the edge function', async () => {
    const { getSupabase } = await import('@/lib/supabase')
    const nav = await openAdmin()
    db.orders[1].total = 12000
    tab(nav, 'Orders')
    fireEvent.click((await screen.findByText(/Chidi Eze/)).closest('button'))
    fireEvent.click(await screen.findByRole('button', { name: /create paystack payment link/i }))
    const sb = await getSupabase()
    await waitFor(() => expect(sb.functions.invoke).toHaveBeenCalledWith('paystack-init', { body: { order_id: 'o2' } }))
    db.orders[1].total = null
  })
})
