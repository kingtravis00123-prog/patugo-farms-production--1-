import CountUp from '@/components/animation/CountUp'
import ScrollReveal from '@/components/animation/ScrollReveal'
import { site } from '@/data/site'

/** Shows only stats that have a real value, so the page never displays invented numbers. */
export default function Stats() {
  const stats = site.stats.filter((s) => s.value !== null)
  return (
    <section className="bg-patugo py-14 text-white" aria-label="Farm at a glance">
      <ScrollReveal className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label}>
            <CountUp to={s.value} suffix={s.suffix} className="font-display text-5xl font-extrabold" />
            <p className="mt-1 text-white/85">{s.label}</p>
          </div>
        ))}
      </ScrollReveal>
    </section>
  )
}
