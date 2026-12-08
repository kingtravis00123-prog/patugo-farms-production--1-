import { motion } from 'motion/react'
import { testimonials } from '@/data/site'

export default function Testimonials() {
  const list = testimonials
  if (!list.length) return null
  return (
    <section className="bg-mist/60 py-24">
      <div className="mx-auto max-w-7xl px-5">
        <h2 className="text-4xl font-extrabold text-pond md:text-5xl">What customers say</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {list.map((t, i) => (
            <motion.figure key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="rounded-3xl bg-white p-7 shadow-sm">
              <blockquote className="text-lg text-ink/85">“{t.quote}”</blockquote>
              <figcaption className="mt-5 font-semibold text-pond">{t.name}<span className="block text-sm font-normal text-ink/60">{t.role}</span></figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  )
}
