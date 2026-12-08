import { useMemo, useState } from 'react'
import { useTable, downloadCsv, naira, when, isPaid } from './useTable'
import { Card, Btn, Search, Empty, PageTitle } from './ui'
import { normalizePhone, toIntlPhone } from '@/lib/validate'

/** Customer database built from orders and bookings (grouped by phone number), plus newsletter subscribers. */
export default function Customers() {
  const orders = useTable('orders'), bookings = useTable('bookings'), subs = useTable('subscribers')
  const [q, setQ] = useState('')
  const customers = useMemo(() => {
    const map = new Map()
    const touch = (name, phone, email, at) => {
      const key = normalizePhone(phone).replace(/^\+?234/, '0')
      const c = map.get(key) || { name, phone, email, orders: 0, bookings: 0, spent: 0, last: at }
      if (!c.email && email) c.email = email
      if (new Date(at) > new Date(c.last)) c.last = at
      map.set(key, c); return c
    }
    orders.rows.forEach((o) => { const c = touch(o.name, o.phone, o.email, o.created_at); c.orders++; if (isPaid(o)) c.spent += Number(o.total || 0) })
    bookings.rows.forEach((b) => { touch(b.name, b.phone, b.email, b.created_at).bookings++ })
    return [...map.values()].sort((a, b) => new Date(b.last) - new Date(a.last))
  }, [orders.rows, bookings.rows])
  const shown = customers.filter((c) => `${c.name} ${c.phone} ${c.email}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <div className="space-y-10">
      <section>
        <PageTitle title={`Customers (${customers.length})`}><Search value={q} onChange={setQ} placeholder="Search customers" /><Btn onClick={() => downloadCsv('customers', customers)}>Export CSV</Btn></PageTitle>
        {!shown.length ? <Empty>Customers appear here after their first order or booking.</Empty> : (
          <Card className="overflow-x-auto p-0"><table className="w-full min-w-[640px] text-left">
            <thead className="bg-mist text-pond"><tr>{['Name', 'Phone', 'Orders', 'Visits', 'Paid total', 'Last activity'].map((h) => <th key={h} scope="col" className="p-3">{h}</th>)}</tr></thead>
            <tbody>{shown.map((c) => (
              <tr key={c.phone} className="border-t border-pond/10"><td className="p-3 font-semibold">{c.name}</td>
                <td className="p-3"><a className="text-patugo-600" href={`https://wa.me/${toIntlPhone(c.phone)}`} target="_blank" rel="noreferrer">{c.phone}</a></td>
                <td className="p-3">{c.orders}</td><td className="p-3">{c.bookings}</td><td className="p-3">{naira(c.spent)}</td><td className="p-3">{when(c.last)}</td></tr>
            ))}</tbody>
          </table></Card>
        )}
      </section>
      <section>
        <PageTitle title={`Newsletter subscribers (${subs.rows.length})`}><Btn onClick={() => downloadCsv('subscribers', subs.rows)}>Export CSV</Btn></PageTitle>
        {subs.rows.length ? <Card className="p-0"><ul className="divide-y divide-pond/10">{subs.rows.map((s) => <li key={s.id} className="flex justify-between gap-3 p-3"><span>{s.email}</span><span className="text-ink/60">{when(s.created_at)}</span></li>)}</ul></Card> : <Empty>No subscribers yet.</Empty>}
      </section>
    </div>
  )
}
