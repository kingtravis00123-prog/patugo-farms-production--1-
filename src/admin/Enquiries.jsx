import { useState } from 'react'
import { useTable, downloadCsv, when } from './useTable'
import { Card, StatusBadge, Btn, Chips, Search, Empty, ErrorNote, PageTitle, selectCls } from './ui'
import { toIntlPhone } from '@/lib/validate'

export default function Enquiries() {
  const { rows, loading, error, update } = useTable('enquiries')
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')
  const counts = { all: rows.length, new: rows.filter((r) => r.status === 'new').length, replied: rows.filter((r) => r.status === 'replied').length, closed: rows.filter((r) => r.status === 'closed').length }
  const shown = rows.filter((e) => (filter === 'all' || e.status === filter) && `${e.name} ${e.phone} ${e.message}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <PageTitle title="Enquiries"><Search value={q} onChange={setQ} placeholder="Search enquiries" /><Btn onClick={() => downloadCsv('enquiries', rows)}>Export CSV</Btn></PageTitle>
      <ErrorNote>{error}</ErrorNote>
      <div className="mb-5"><Chips options={['all', 'new', 'replied', 'closed']} value={filter} onChange={setFilter} counts={counts} /></div>
      {loading ? <p>Loading…</p> : !shown.length ? <Empty>No enquiries here.</Empty> : (
        <div className="space-y-3">{shown.map((e) => (
          <Card key={e.id} className="grid gap-3 md:grid-cols-[1fr_auto]">
            <div>
              <p className="font-bold text-pond">{e.name} <span className="font-normal text-ink/60">({e.customer_type})</span></p>
              <p><a className="font-semibold text-patugo-600" href={`tel:${e.phone}`}>{e.phone}</a> · <a className="font-semibold text-patugo-600" href={`https://wa.me/${toIntlPhone(e.phone)}`} target="_blank" rel="noreferrer">WhatsApp</a>{e.email && <> · <a href={`mailto:${e.email}`} className="text-patugo-600">{e.email}</a></>}</p>
              <p className="mt-2 whitespace-pre-line">{e.message}</p><p className="mt-1 text-sm text-ink/60">{when(e.created_at)}</p>
            </div>
            <div className="space-y-2"><StatusBadge status={e.status} />
              <select aria-label="Enquiry status" value={e.status} onChange={(ev) => update(e.id, { status: ev.target.value })} className={`${selectCls} block`}>{['new', 'replied', 'closed'].map((s) => <option key={s}>{s}</option>)}</select></div>
          </Card>
        ))}</div>
      )}
    </div>
  )
}
