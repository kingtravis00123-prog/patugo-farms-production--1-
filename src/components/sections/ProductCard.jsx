import { motion } from 'motion/react'
import ThreeDCard from '@/components/ui/ThreeDCard'
import AnimatedButton from '@/components/motion/AnimatedButton'
import { cn } from '@/lib/utils'
import { waLink } from '@/data/site'

export default function ProductCard({ item, heading: H = 'h3' }) {
  return (
    <ThreeDCard>
      <motion.article whileHover={{ y: -4 }} className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_10px_40px_-18px_rgba(5,46,34,.45)]">
        <div className={cn('relative h-44 overflow-hidden bg-gradient-to-br', item.tone)} style={{ transform: 'translateZ(30px)' }}>
          {item.image_url && <img src={item.image_url} alt={item.name} loading="lazy" width="400" height="176" className="absolute inset-0 h-full w-full object-cover" />}
          {!item.in_stock && <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-sm font-semibold text-pond">Out of stock</span>}
          <svg viewBox="0 0 120 60" className="absolute bottom-3 right-4 h-16 text-white/25" fill="currentColor" aria-hidden="true">
            <path d="M4 30c14-18 38-22 62-10l18-14v20l18 4-18 4v20L66 40C42 52 18 48 4 30z" />
          </svg>
        </div>
        <div className="flex flex-1 flex-col p-6" style={{ transform: 'translateZ(20px)' }}>
          <H className="text-2xl font-bold text-pond">{item.name}</H>
          <p className="mt-2 text-ink/75">{item.blurb}</p>
          {item.price != null && <p className="mt-3 text-xl font-bold text-patugo-600">₦{Number(item.price).toLocaleString()} <span className="text-sm font-medium text-ink/60">{item.unit}</span></p>}
          {item.items.length > 0 && <p className="mt-3 text-sm font-semibold text-patugo-600">{item.items.join(', ')}</p>}
          <div className="mt-auto pt-5">
            <AnimatedButton href={waLink(`Hello Patugo Farms, I would like to know the price and availability of: ${item.name}.`)} target="_blank" rel="noreferrer" variant="green" className="w-full">
              {item.in_stock ? (item.price != null ? 'Order this' : 'Ask for price') : 'Ask when back in stock'}
            </AnimatedButton>
          </div>
        </div>
      </motion.article>
    </ThreeDCard>
  )
}
