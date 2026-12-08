import PageHeader from '@/components/sections/PageHeader'
import ScrollReveal from '@/components/animation/ScrollReveal'
import { about, values, site } from '@/data/site'

export default function About() {
  return (
    <>
      <PageHeader title="About Patugo Farms" intro="A catfish farm in Port Harcourt built on clean water, honest dealing and good service." />
      <section className="mx-auto max-w-5xl space-y-6 px-5 py-20">
        {about.story.map((p) => <p key={p} className="text-xl leading-relaxed">{p}</p>)}
        <ScrollReveal className="grid gap-6 pt-8 md:grid-cols-2">
          <div className="rounded-3xl bg-pond p-8 text-white"><h2 className="text-3xl font-extrabold">Mission</h2><p className="mt-3 text-white/85">{about.mission}</p></div>
          <div className="rounded-3xl bg-patugo p-8 text-white"><h2 className="text-3xl font-extrabold">Vision</h2><p className="mt-3 text-white/90">{about.vision}</p></div>
        </ScrollReveal>

        <h2 className="pt-12 text-4xl font-extrabold text-pond">Our production philosophy</h2>
        <p className="text-lg">{about.philosophy}</p>

        <h2 className="pt-12 text-4xl font-extrabold text-pond">Core values</h2>
        <ScrollReveal className="grid gap-5 sm:grid-cols-2">
          {values.map((v) => <div key={v.title} className="rounded-3xl bg-white p-6 shadow-sm"><h3 className="text-xl font-bold text-pond">{v.title}</h3><p className="mt-1 text-ink/75">{v.text}</p></div>)}
        </ScrollReveal>

        <h2 className="pt-12 text-4xl font-extrabold text-pond">What makes us different</h2>
        <ul className="list-disc space-y-2 pl-6 text-lg">{about.different.map((d) => <li key={d}>{d}</li>)}</ul>

        {about.milestones.length > 0 && (<>
          <h2 className="pt-12 text-4xl font-extrabold text-pond">Milestones</h2>
          <ol className="space-y-3 border-l-2 border-patugo pl-6">{about.milestones.map((m) => <li key={m.year}><b>{m.year}</b>: {m.text}</li>)}</ol></>)}

        {about.team.length > 0 && (<>
          <h2 className="pt-12 text-4xl font-extrabold text-pond">Management and staff</h2>
          <div className="grid gap-5 sm:grid-cols-2">{about.team.map((t) => (
            <div key={t.name} className="rounded-3xl bg-white p-6 text-center shadow-sm"><img src={t.image} alt={t.name} className="mx-auto h-24 w-24 rounded-full object-cover object-[center_30%]" /><h3 className="mt-4 text-xl font-bold">{t.name}</h3><p className="text-ink/60">{t.role}</p></div>))}</div></>)}

        <h2 className="pt-12 text-4xl font-extrabold text-pond">Find the farm</h2>
        <p className="text-lg">{site.address}</p>
      </section>
    </>
  )
}
