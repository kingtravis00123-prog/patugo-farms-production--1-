import { useState } from 'react'
import { useTable, naira } from './useTable'
import { Card, Btn, Empty, ErrorNote, PageTitle, selectCls } from './ui'
import { categories } from '@/data/site'
import { sanitize } from '@/lib/validate'
import { cn } from '@/lib/utils'

const blank = { category: 'table', name: '', description: '', unit: '', price: '', quantity: '', in_stock: true, active: true, image_url: '', sort: 0 }
const field = `${selectCls} mt-1 w-full`

export default function Products() {
  const { rows, loading, error, insert, update, remove } = useTable('products', { order: 'sort', ascending: true })
  const [f, setF] = useState(blank)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const save = async (e) => {
    e.preventDefault()
    const row = { category: f.category, name: sanitize(f.name, 120), description: sanitize(f.description, 300), unit: sanitize(f.unit, 40), image_url: sanitize(f.image_url, 300),
      in_stock: f.in_stock, active: f.active, price: f.price === '' ? null : Number(f.price), quantity: f.quantity === '' ? null : Number(f.quantity), sort: Number(f.sort) || 0 }
    const ok = editing ? await update(editing, row) : await insert(row)
    if (ok) { setF(blank); setEditing(null); setShowForm(false) }
  }
  const edit = (p) => { setEditing(p.id); setShowForm(true); setF({ ...blank, ...p, price: p.price ?? '', quantity: p.quantity ?? '' }); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <div className="space-y-6">
      <PageTitle title="Products and stock"><Btn variant="green" onClick={() => { setEditing(null); setF(blank); setShowForm(!showForm) }}>{showForm ? 'Close form' : 'Add product'}</Btn></PageTitle>
      <ErrorNote>{error}</ErrorNote>
      {showForm && (
        <Card><form onSubmit={save} className="grid gap-4 md:grid-cols-3" aria-label="Product form">
          <h2 className="text-xl font-bold text-pond md:col-span-3">{editing ? 'Edit product' : 'New product'}</h2>
          <label className="font-semibold">Name<input required value={f.name} onChange={set('name')} className={field} /></label>
          <label className="font-semibold">Category<select value={f.category} onChange={set('category')} className={field}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label className="font-semibold">Unit (per kg, per piece)<input value={f.unit} onChange={set('unit')} className={field} /></label>
          <label className="font-semibold">Price (₦). Blank means "ask for price"<input type="number" min="0" step="any" value={f.price} onChange={set('price')} className={field} /></label>
          <label className="font-semibold">Quantity available. Blank means not tracked<input type="number" min="0" value={f.quantity} onChange={set('quantity')} className={field} /></label>
          <label className="font-semibold">Display order<input type="number" value={f.sort} onChange={set('sort')} className={field} /></label>
          <label className="font-semibold md:col-span-2">Description<input value={f.description} onChange={set('description')} className={field} /></label>
          <label className="font-semibold">Image URL<input value={f.image_url} onChange={set('image_url')} placeholder="/media/products/catfish.webp" className={field} /></label>
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={f.in_stock} onChange={set('in_stock')} className="h-5 w-5" /> In stock</label>
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={f.active} onChange={set('active')} className="h-5 w-5" /> Show on website</label>
          <div className="flex gap-3 md:col-span-3"><Btn variant="green" type="submit">{editing ? 'Save changes' : 'Add product'}</Btn><Btn variant="ghost" type="button" onClick={() => { setShowForm(false); setEditing(null) }}>Cancel</Btn></div>
        </form></Card>
      )}
      {loading ? <p>Loading…</p> : !rows.length ? <Empty>No products yet.</Empty> : (
        <div className="grid gap-4 lg:grid-cols-2">
          {rows.map((p) => {
            const low = p.quantity != null && p.quantity <= 5
            return (
              <Card key={p.id} className={cn('space-y-3', !p.active && 'opacity-60')}>
                <div className="flex items-start justify-between gap-3">
                  <div><p className="text-lg font-bold text-pond">{p.name}</p><p className="text-sm text-ink/70">{categories.find((c) => c.id === p.category)?.name} · {p.price != null ? `${naira(p.price)} ${p.unit}` : 'No price set'}</p></div>
                  <span className={cn('rounded-full px-3 py-1 text-xs font-bold uppercase', !p.in_stock ? 'bg-red-100 text-red-800' : low ? 'bg-amber/30 text-amber-900' : 'bg-emerald-100 text-emerald-900')}>{!p.in_stock ? 'Out of stock' : low ? 'Low stock' : 'In stock'}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="text-sm font-semibold">Quantity
                    <input type="number" min="0" aria-label={`Quantity of ${p.name}`} defaultValue={p.quantity ?? ''} placeholder="not tracked" onBlur={(e) => { const v = e.target.value === '' ? null : Number(e.target.value); if (v !== p.quantity) update(p.id, { quantity: v }) }} className={`${selectCls} ml-2 w-28`} /></label>
                  {!p.active && <span className="rounded bg-mist px-2 py-1 text-sm">Hidden from website</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Btn variant="ghost" onClick={() => update(p.id, { in_stock: !p.in_stock })}>{p.in_stock ? 'Mark out of stock' : 'Mark in stock'}</Btn>
                  <Btn variant="ghost" onClick={() => update(p.id, { active: !p.active })}>{p.active ? 'Hide' : 'Show'}</Btn>
                  <Btn onClick={() => edit(p)}>Edit</Btn>
                  <Btn variant="danger" onClick={() => window.confirm(`Delete ${p.name}?`) && remove(p.id)}>Delete</Btn>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
