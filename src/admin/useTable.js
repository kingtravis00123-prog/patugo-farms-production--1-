import { useEffect, useState } from 'react'
import { getSupabase } from '@/lib/supabase'

/** Loads a table for the admin and gives helpers to update, insert and delete rows. */
export function useTable(table, { order = 'created_at', ascending = false } = {}) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0) // bump to reload

  useEffect(() => {
    let alive = true
    ;(async () => {
      const sb = await getSupabase()
      const { data, error: e } = await sb.from(table).select('*').order(order, { ascending })
      if (!alive) return
      if (e) setError(e.message); else { setRows(data); setError('') }
      setLoading(false)
    })()
    return () => { alive = false }
  }, [table, order, ascending, tick])

  const run = async (fn) => {
    const sb = await getSupabase()
    const { error: e } = await fn(sb.from(table))
    if (e) setError(e.message); else setTick((t) => t + 1)
    return !e
  }
  return {
    rows, loading, error, reload: () => setTick((t) => t + 1),
    update: (id, patch) => run((t) => t.update(patch).eq('id', id)),
    insert: (row) => run((t) => t.insert(row)),
    remove: (id) => run((t) => t.delete().eq('id', id)),
  }
}

/** A stable "now" for the life of the component (keeps render pure). */
export const useNow = () => useState(() => Date.now())[0]

export function downloadCsv(name, rows) {
  if (!rows.length) return
  const cols = Object.keys(rows[0])
  const esc = (v) => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = `'${s}`; return `"${s.replaceAll('"', '""')}"` } // blocks spreadsheet formula injection
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n')
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: `${name}.csv` })
  a.click(); URL.revokeObjectURL(a.href)
}

export const naira = (n) => `₦${Number(n || 0).toLocaleString('en-NG')}`
export const when = (d) => new Date(d).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })
export const dayKey = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}` }
export const isPaid = (o) => o.status === 'paid' || o.status === 'completed'
