import { useState } from 'react'
import { useTable, useNow, naira, when, dayKey, isPaid } from './useTable'
import { Card, Kpi, StatusBadge, Chips } from './ui'

const DAY = 864e5

export default function Overview({ go }) {
  const orders = useTable('orders'), bookings = useTable('bookings', { order: 'booking_date', ascending: true })
  const enquiries = useTable('enquiries'), subs = useTable('subscribers'), products = useTable('products', { order: 'sort', ascending: true })
  const now = useNow()
  const [range, setRange] = useState('14 days')
  const n = range === '14 days' ? 14 : 30

  const paidIn = (from, to) => orders.rows.filter((o) => isPaid(o) && new Date(o.paid_at || o.created_at) >= from && new Date(o.paid_at || o.created_at) < to).reduce((s, o) => s + Number(o.total || 0), 0)
  const rev30 = paidIn(now - 30 * DAY, now + DAY), revPrev = paidIn(now - 60 * DAY, now - 30 * DAY)
  const trend = revPrev ? Math.round(((rev30 - revPrev) / revPrev) * 100) : null
  const today = dayKey(now)
  const ordersToday = orders.rows.filter((o) => dayKey(o.created_at) === today).length
  const orders7 = orders.rows.filter((o) => new Date(o.created_at) > now - 7 * DAY).length
  const awaiting = orders.rows.filter((o) => ['new', 'confirmed'].includes(o.status) && Number(o.total) > 0).reduce((s, o) => s + Number(o.total), 0)
  const upcoming = bookings.rows.filter((b) => b.booking_date >= today && b.booking_date <= dayKey(now + 7 * DAY) && ['pending', 'confirmed'].includes(b.status))
  const lowStock = products.rows.filter((p) => p.active && (!p.in_stock || (p.quantity != null && p.quantity <= 5)))

  const days = Array.from({ length: n }, (_, i) => { const d = new Date(now - (n - 1 - i) * DAY); return { key: dayKey(d), label: d.getDate(), rev: 0, orders: 0 } })
  orders.rows.forEach((o) => {
    const c = days.find((x) => x.key === dayKey(o.created_at)); if (c) c.orders++
    if (isPaid(o)) { const p = days.find((x) => x.key === dayKey(o.paid_at || o.created_at)); if (p) p.rev += Number(o.total || 0) }
  })
  const maxRev = Math.max(1, ...days.map((d) => d.rev)), maxOrd = Math.max(1, ...days.map((d) => d.orders))

  const statuses = ['new', 'confirmed', 'paid', 'completed', 'cancelled']
  const byStatus = statuses.map((s) => [s, orders.rows.filter((o) => o.status === s).length])
  const topMap = {}; orders.rows.forEach((o) => { topMap[o.product_name] = (topMap[o.product_name] || 0) + 1 })
  const top = Object.entries(topMap).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const activity = [
    ...orders.rows.slice(0, 8).map((o) => ({ t: o.created_at, tab: 'Orders', text: `${o.name} ordered ${o.product_name}`, status: o.status })),
    ...enquiries.rows.slice(0, 8).map((e) => ({ t: e.created_at, tab: 'Enquiries', text: `${e.name} sent an enquiry`, status: e.status })),
    ...bookings.rows.map((b) => ({ t: b.created_at, tab: 'Bookings', text: `${b.name} booked ${b.purpose.toLowerCase()}`, status: b.status })),
  ].sort((a, b) => new Date(b.t) - new Date(a.t)).slice(0, 8)

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Revenue, last 30 days" value={naira(rev30)} trend={trend} hint="paid orders" />
        <Kpi label="Orders today" value={ordersToday} hint={`${orders7} in the last 7 days`} />
        <Kpi label="Awaiting payment" value={naira(awaiting)} hint="new and confirmed orders with a total" />
        <Kpi label="Visits next 7 days" value={upcoming.length} hint={`${enquiries.rows.filter((e) => e.status === 'new').length} new enquiries · ${subs.rows.length} subscribers`} />
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold text-pond">Revenue and orders</h2><Chips options={['14 days', '30 days']} value={range} onChange={setRange} /></div>
        <div className="mt-6 flex h-56 items-end gap-1 sm:gap-2" role="img" aria-label={`Revenue and orders per day, last ${n} days`}>
          {days.map((d) => (
            <div key={d.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${d.key}: ${naira(d.rev)} paid, ${d.orders} orders`}>
              <span className="text-[10px] font-bold text-ink/60">{d.orders || ''}</span>
              <div className="w-full rounded-t bg-patugo" style={{ height: `${Math.max((d.rev / maxRev) * 70, d.rev ? 4 : 1)}%`, opacity: d.rev ? 1 : 0.2 }} />
              <div className="w-full rounded bg-amber" style={{ height: `${(d.orders / maxOrd) * 16}%`, minHeight: d.orders ? 4 : 0 }} />
              <span className="text-[10px] text-ink/60">{d.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 flex gap-5 text-sm text-ink/70"><span><i className="mr-1 inline-block h-3 w-3 rounded bg-patugo" />Paid revenue</span><span><i className="mr-1 inline-block h-3 w-3 rounded bg-amber" />Orders placed</span></p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl font-bold text-pond">Order pipeline</h2>
          <ul className="mt-4 space-y-3">{byStatus.map(([s, c]) => (
            <li key={s}><div className="flex justify-between text-sm font-semibold capitalize"><span>{s}</span><span>{c}</span></div>
              <div className="mt-1 h-3 rounded-full bg-mist"><div className="h-3 rounded-full bg-patugo" style={{ width: `${orders.rows.length ? (c / orders.rows.length) * 100 : 0}%` }} /></div></li>
          ))}</ul>
        </Card>
        <Card>
          <h2 className="text-xl font-bold text-pond">Most ordered products</h2>
          {top.length ? <ol className="mt-4 space-y-2">{top.map(([name, c], i) => <li key={name} className="flex justify-between gap-3"><span>{i + 1}. {name}</span><b>{c}</b></li>)}</ol> : <p className="mt-4 text-ink/70">Appears after your first orders.</p>}
          <h2 className="mt-8 text-xl font-bold text-pond">Stock alerts</h2>
          {lowStock.length ? <ul className="mt-3 space-y-2">{lowStock.map((p) => <li key={p.id} className="flex justify-between gap-3"><span>{p.name}</span><span className="font-bold text-red-700">{!p.in_stock ? 'Out of stock' : `${p.quantity} left`}</span></li>)}</ul> : <p className="mt-3 text-ink/70">All tracked products are well stocked.</p>}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl font-bold text-pond">Upcoming visits</h2>
          {upcoming.length ? <ul className="mt-4 divide-y divide-pond/10">{upcoming.slice(0, 6).map((b) => <li key={b.id} className="flex items-center justify-between gap-3 py-3"><span><b>{b.booking_date}</b> at {b.slot} · {b.name}<span className="block text-sm text-ink/60">{b.purpose}, {b.people} {b.people === 1 ? 'person' : 'people'}</span></span><StatusBadge status={b.status} /></li>)}</ul> : <p className="mt-4 text-ink/70">No visits in the next 7 days.</p>}
          <button onClick={() => go('Bookings')} className="mt-3 font-semibold text-patugo-600 underline">All bookings</button>
        </Card>
        <Card>
          <h2 className="text-xl font-bold text-pond">Recent activity</h2>
          {activity.length ? <ul className="mt-4 divide-y divide-pond/10">{activity.map((a, i) => <li key={i} className="flex items-center justify-between gap-3 py-3"><span><button onClick={() => go(a.tab)} className="text-left font-semibold hover:underline">{a.text}</button><span className="block text-sm text-ink/60">{when(a.t)}</span></span><StatusBadge status={a.status} /></li>)}</ul> : <p className="mt-4 text-ink/70">Nothing yet. New orders, enquiries and bookings show up here.</p>}
        </Card>
      </div>
    </div>
  )
}
