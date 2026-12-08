import { useState } from 'react'
import { useTable, useNow, downloadCsv, when, dayKey } from './useTable'
import { Card, StatusBadge, Btn, Chips, Empty, ErrorNote, PageTitle, selectCls } from './ui'
import { toIntlPhone } from '@/lib/validate'

export default function Bookings() {
  const { rows, loading, error, update } = useTable('bookings', { order: 'booking_date', ascending: true })
  const now = useNow()
  const today = dayKey(now)
  const [filter, setFilter] = useState('upcoming')
  const shown = rows.filter((b) => filter === 'all' || (filter === 'upcoming' ? b.booking_date >= today && b.status !== 'cancelled' : b.status === filter))
  const counts = { upcoming: rows.filter((b) => b.booking_date >= today && b.status !== 'cancelled').length, pending: rows.filter((b) => b.status === 'pending').length, all: rows.length }

  const grouped = shown.reduce((m, b) => { (m[b.booking_date] ||= []).push(b); return m }, {})
  return (
    <div>
      <PageTitle title="Bookings"><Btn onClick={() => downloadCsv('bookings', rows)}>Export CSV</Btn></PageTitle>
      <ErrorNote>{error}</ErrorNote>
      <div className="mb-5"><Chips options={['upcoming', 'pending', 'all']} value={filter} onChange={setFilter} counts={counts} /></div>
      {loading ? <p>Loading…</p> : !shown.length ? <Empty>No bookings here yet.</Empty> : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([date, list]) => (
            <section key={date} aria-label={date}>
              <h2 className="mb-2 text-lg font-bold text-pond">{new Date(`${date}T12:00:00`).toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long' })}{date === today && <span className="ml-2 rounded-full bg-amber px-2 py-0.5 text-xs">Today</span>}</h2>
              <div className="space-y-3">
                {list.sort((a, b) => a.slot.localeCompare(b.slot)).map((b) => (
                  <Card key={b.id} className="grid gap-3 md:grid-cols-[auto_1.5fr_auto_auto] md:items-center">
                    <b className="font-display text-2xl text-patugo-600">{b.slot}</b>
                    <div><p className="font-bold text-pond">{b.name} <span className="font-normal text-ink/60">· {b.people} {b.people === 1 ? 'person' : 'people'}</span></p>
                      <p>{b.purpose}</p><p className="text-sm text-ink/70"><a href={`tel:${b.phone}`} className="font-semibold text-patugo-600">{b.phone}</a>{b.email && ` · ${b.email}`}</p>
                      {b.notes && <p className="mt-1 text-sm">Note: {b.notes}</p>}<p className="text-xs text-ink/50">Requested {when(b.created_at)}</p></div>
                    <div className="flex flex-col gap-2"><StatusBadge status={b.status} />
                      <select aria-label="Booking status" value={b.status} onChange={(e) => update(b.id, { status: e.target.value })} className={selectCls}>{['pending', 'confirmed', 'completed', 'cancelled'].map((s) => <option key={s}>{s}</option>)}</select></div>
                    <a className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#25D366] px-4 font-semibold text-white" target="_blank" rel="noreferrer"
                      href={`https://wa.me/${toIntlPhone(b.phone)}?text=${encodeURIComponent(`Hello ${b.name}, this is Patugo Farms about your ${b.purpose.toLowerCase()} on ${b.booking_date} at ${b.slot}.`)}`}>WhatsApp</a>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
