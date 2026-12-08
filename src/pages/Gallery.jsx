import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import PageHeader from '@/components/sections/PageHeader'
import { cn } from '@/lib/utils'

const photos = [
  { id: 1, src: '/images/grow out pond-img.jpg', alt: 'Grow-out pond', cat: 'Ponds', span: 'row-span-2' },
  { id: 2, src: '/images/Catfish at harvest-img.jpg', alt: 'Catfish at harvest', cat: 'Harvest' },
  { id: 3, src: '/images/hatchry img.jpeg', alt: 'Fingerlings', cat: 'Hatchery' },
  { id: 4, src: '/images/smoked packaged catfish-img.jpg', alt: 'Smoked fish, packed', cat: 'Smoked fish', span: 'row-span-2' },
  { id: 5, src: '/images/catfish_feeding-img.jpg', alt: 'Feeding', cat: 'Feeding' },
  { id: 6, src: '/images/quality water testing-img.jpg', alt: 'Water testing', cat: 'Quality' },
]
const cats = ['All', ...new Set(photos.map((p) => p.cat))]

export default function Gallery() {
  const [cat, setCat] = useState('All')
  const shown = photos.filter((p) => cat === 'All' || p.cat === cat)
  return (
    <>
      <PageHeader title="Gallery" intro="Ponds, harvests, hatchery work and products." />
      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Gallery filter">
          {cats.map((c) => <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={cn('min-h-11 rounded-full px-5 font-semibold transition-colors', cat === c ? 'bg-pond text-white' : 'bg-mist text-pond hover:bg-reed/50')}>{c}</button>)}
        </div>
        <motion.div layout className="mt-8 grid auto-rows-[200px] grid-cols-2 gap-4 md:grid-cols-3">
          <AnimatePresence>
            {shown.map((p) => (
              <motion.figure layout key={p.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} whileHover={{ scale: 1.02 }}
                className={cn('relative overflow-hidden rounded-3xl bg-gradient-to-br from-patugo to-pond-2', p.span)}>
                {p.src ? <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover" /> : <figcaption className="absolute inset-0 grid place-items-center p-4 text-center text-white/80">Add photo: {p.alt}</figcaption>}
              </motion.figure>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>
    </>
  )
}
