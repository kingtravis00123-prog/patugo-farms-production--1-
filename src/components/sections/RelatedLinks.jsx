import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

const related = {
  '/about': ['/farm', '/quality', '/products'], '/farm': ['/quality', '/book', '/products'], '/quality': ['/farm', '/products', '/contact'],
  '/products': ['/order', '/quality', '/book'], '/gallery': ['/book', '/products', '/contact'], '/contact': ['/book', '/order', '/products'],
  '/order': ['/products', '/contact', '/book'], '/book': ['/farm', '/contact', '/products'],
}
const all = { '/farm': ['Our farm', 'Ponds, hatchery, feeding and harvesting.'], '/quality': ['Quality and sustainability', 'How we keep fish healthy.'], '/products': ['Products', 'Catfish, fingerlings, juveniles, smoked fish.'], '/book': ['Book a visit', 'Pick a day and time.'], '/order': ['Place an order', 'Order by WhatsApp or online.'], '/contact': ['Contact us', 'Call, message or visit.'] }

/** "Keep exploring" links at the bottom of inner pages (internal linking). */
export default function RelatedLinks({ path }) {
  const list = related[path]
  if (!list) return null
  return (
    <aside aria-label="Keep exploring" className="border-t border-pond/10 bg-mist/50 py-16">
      <div className="mx-auto max-w-7xl px-5">
        <p className="font-display text-2xl font-bold text-pond">Keep exploring</p>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {list.map((to) => (
            <li key={to}><Link to={to} className="group flex h-full items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-sm transition hover:shadow-md">
              <span><span className="block text-xl font-bold text-pond">{all[to][0]}</span><span className="text-ink/70">{all[to][1]}</span></span>
              <ArrowRight className="h-5 w-5 shrink-0 text-patugo transition group-hover:translate-x-1" />
            </Link></li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
