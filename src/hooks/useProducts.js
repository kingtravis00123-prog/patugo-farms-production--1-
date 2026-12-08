import { useEffect, useState } from 'react'
import { categories } from '@/data/site'
import { fetchProducts } from '@/lib/api'

const categoryFor = (cat) => categories.find((c) => c.id === cat)
const toneFor = (cat) => categoryFor(cat)?.tone || 'from-patugo to-pond-2'
const imageFor = (cat) => categoryFor(cat)?.image_url || ''
const fromStatic = categories.map((c) => ({ ...c, price: null, in_stock: true }))

/** Live products from Supabase when configured, otherwise the starter list in data/site.js. */
export function useProducts() {
  const [products, setProducts] = useState(fromStatic)
  useEffect(() => {
    let alive = true
    fetchProducts().then((rows) => {
      if (!alive || !rows) return
      setProducts(rows.map((r) => ({
        id: r.id,
        name: r.name,
        blurb: r.description,
        unit: r.unit,
        tone: toneFor(r.category),
        items: [],
        price: r.price,
        in_stock: r.in_stock && r.quantity !== 0,
        image_url: r.image_url || imageFor(r.category),
      })))
    }).catch(() => {})
    return () => { alive = false }
  }, [])
  return products
}
