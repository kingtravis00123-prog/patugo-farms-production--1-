import PageHeader from '@/components/sections/PageHeader'
import ScrollReveal from '@/components/animation/ScrollReveal'
import Icon from '@/components/ui/Icon'
import ThreeDCard from '@/components/ui/ThreeDCard'
import AnimatedButton from '@/components/motion/AnimatedButton'
import { operations } from '@/data/site'

export default function Farm() {
  return (
    <>
      <PageHeader title="Inside the farm" intro="How fish are bred, fed, grown, harvested and handled at Patugo Farms." />
      <section className="mx-auto max-w-7xl px-5 py-20">
        <ScrollReveal className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {operations.map((o) => (
            <ThreeDCard key={o.id}>
              <div className="h-full rounded-3xl bg-white p-8 shadow-sm">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-mist text-patugo-600" style={{ transform: 'translateZ(30px)' }}><Icon name={o.icon} className="h-7 w-7" /></span>
                <h2 className="mt-5 text-2xl font-bold text-pond">{o.title}</h2>
                <p className="mt-2 text-ink/75">{o.text}</p>
              </div>
            </ThreeDCard>
          ))}
        </ScrollReveal>
        <div className="mt-14 flex flex-wrap items-center gap-4 rounded-3xl bg-pond p-8 text-white">
          <p className="flex-1 text-xl">Want to see it in person? Visits are by appointment, Monday to Saturday.</p>
          <AnimatedButton to="/book">Book a farm visit</AnimatedButton>
        </div>
      </section>
    </>
  )
}
