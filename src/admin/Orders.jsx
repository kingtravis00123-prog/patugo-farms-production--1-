import { useState } from 'react'
import { useTable, downloadCsv, naira, when } from './useTable'
import { Card, StatusBadge, Btn, Chips, Search, Empty, ErrorNote, PageTitle, selectCls } from './ui'
import { getSupabase } from '@/lib/supabase'
import { toIntlPhone } from '@/lib/validate'

const statuses = ['new', 'confirmed', 'paid', 'completed', 'cancelled']

function Payment({ o, reload }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [copied, setCopied] = useState(false)
  const url = o.payment_url
  const create = async () => {
    setBusy(true); setErr('')
    const sb = await getSupabase()
    const { data, error } = await sb.functions.invoke('paystack-init', { body: { order_id: o.id } })
    setBusy(false)
    if (error || data?.error) setErr(data?.error || 'Could not reach the payment function. Is it deployed? (README, section 6)')
    else reload()
  }
  if (['paid', 'completed'].includes(o.status)) return <p className="font-semibold text-emerald-800">Paid {o.paid_at ? `on ${when(o.paid_at)}` : ''} {o.payment_channel && `via ${o.payment_channel}`}</p>
  const msg = `Hello ${o.name}, here is your Patugo Farms payment link for ${o.product_name} (${naira(o.total)}): ${url}`
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Btn variant="green" disabled={busy || !(Number(o.total) > 0) || o.status === 'cancelled'} onClick={create}>{busy ? 'Creating…' : url ? 'Create a new payment link' : 'Create Paystack payment link'}</Btn>
        {url && <>
          <Btn variant="ghost" onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500) }}>{copied ? 'Copied' : 'Copy link'}</Btn>
          <a className="inline-flex min-h-11 items-center rounded-full bg-[#25D366] px-5 font-semibold text-white" href={`https://wa.me/${toIntlPhone(o.phone)}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer">Send link on WhatsApp</a>
        </>}
      </div>
      {!(Number(o.total) > 0) && <p className="text-sm text-ink/60">Enter the order total first, then create a payment link.</p>}
      {err && <p role="alert" className="text-sm font-semibold text-red-700">{err}</p>}
    </div>
  )
}

export default function Orders() {
  const { rows, loading, error, update, reload } = useTable('orders')
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const counts = { all: rows.length, ...Object.fromEntries(statuses.map((s) => [s, rows.filter((o) => o.status === s).length])) }
  const shown = rows.filter((o) => (filter === 'all' || o.status === filter) && `${o.name} ${o.phone} ${o.product_name}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <div>
      <PageTitle title="Orders"><Search value={q} onChange={setQ} placeholder="Search name, phone or product" /><Btn onClick={() => downloadCsv('orders', rows)}>Export CSV</Btn></PageTitle>
      <ErrorNote>{error}</ErrorNote>
      <div className="mb-5"><Chips options={['all', ...statuses]} value={filter} onChange={setFilter} counts={counts} /></div>
      {loading ? <p>Loading…</p> : !shown.length ? <Empty>{rows.length ? 'No orders match.' : 'No orders yet. Orders placed on the website appear here.'}</Empty> : (
        <div className="space-y-3">
          {shown.map((o) => (
            <Card key={o.id} className="p-0">
              <button className="grid w-full gap-2 p-5 text-left md:grid-cols-[1.5fr_1fr_auto] md:items-center" aria-expanded={open === o.id} onClick={() => setOpen(open === o.id ? null : o.id)}>
                <span><b className="text-pond">{o.product_name}</b> <span className="text-ink/70">× {o.quantity_text}</span><span className="block text-sm text-ink/70">{o.name} · {o.phone}</span></span>
                <span className="text-sm text-ink/70">{when(o.created_at)}<span className="block font-bold text-pond">{o.total != null ? naira(o.total) : 'No total yet'}</span></span>
                <StatusBadge status={o.status} />
              </button>
              {open === o.id && (
                <div className="space-y-5 border-t border-pond/10 p-5">
                  <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
                    <div><dt className="text-sm text-ink/60">Customer</dt><dd className="font-semibold">{o.name}</dd></div>
                    <div><dt className="text-sm text-ink/60">Phone</dt><dd><a className="font-semibold text-patugo-600" href={`tel:${o.phone}`}>{o.phone}</a> · <a className="font-semibold text-patugo-600" href={`https://wa.me/${toIntlPhone(o.phone)}`} target="_blank" rel="noreferrer">WhatsApp</a></dd></div>
                    <div><dt className="text-sm text-ink/60">Email</dt><dd className="font-semibold">{o.email || 'None given'}</dd></div>
                    <div><dt className="text-sm text-ink/60">Collection</dt><dd className="font-semibold">{o.collection}</dd></div>
                    {o.notes && <div className="sm:col-span-2"><dt className="text-sm text-ink/60">Notes</dt><dd>{o.notes}</dd></div>}
                  </dl>
                  <div className="flex flex-wrap gap-4">
                    <label className="text-sm font-semibold">Total (₦)<input type="number" min="0" step="any" defaultValue={o.total ?? ''} onBlur={(e) => { const v = e.target.value === '' ? null : Number(e.target.value); if (v !== o.total) update(o.id, { total: v }) }} className={`${selectCls} mt-1 block w-44`} /></label>
                    <label className="text-sm font-semibold">Status<select value={o.status} onChange={(e) => update(o.id, { status: e.target.value })} className={`${selectCls} mt-1 block w-44`}>{statuses.map((s) => <option key={s}>{s}</option>)}</select></label>
                  </div>
                  <Payment o={o} reload={reload} />
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
