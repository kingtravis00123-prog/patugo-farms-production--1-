import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Plus } from 'lucide-react'
import { faqs } from '@/data/site'

export default function FAQ() {
  const [open, setOpen] = useState(0)
  return (
    <div className="divide-y divide-pond/15 border-y border-pond/15">
      {faqs.map((f, i) => (
        <div key={f.q}>
          <h3>
            <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left text-xl font-bold text-pond">
              {f.q}
              <motion.span animate={{ rotate: open === i ? 45 : 0 }} className="shrink-0"><Plus /></motion.span>
            </button>
          </h3>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                <p className="pb-5 text-ink/80">{f.a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  )
}
