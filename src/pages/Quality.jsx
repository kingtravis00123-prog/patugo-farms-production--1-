import PageHeader from '@/components/sections/PageHeader'
import ScrollReveal from '@/components/animation/ScrollReveal'
import Icon from '@/components/ui/Icon'
import { practices, about } from '@/data/site'

export default function Quality() {
  return (
    <>
      <PageHeader title="Quality assurance and sustainability" intro="Healthy fish start with how the farm is run. These are the routines behind every harvest." />
      <section className="mx-auto max-w-5xl px-5 py-20">
        <ScrollReveal className="space-y-5">
          {practices.map((p) => (
            <div key={p.id} className="flex gap-5 rounded-3xl bg-white p-7 shadow-sm">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-patugo text-white"><Icon name={p.icon} className="h-7 w-7" /></span>
              <div><h2 className="text-2xl font-bold text-pond">{p.title}</h2><p className="mt-1 text-ink/75">{p.text}</p></div>
            </div>
          ))}
        </ScrollReveal>
        {about.certifications.length > 0 && (
          <div className="mt-16"><h2 className="text-3xl font-extrabold text-pond">Certifications and approvals</h2>
            <ul className="mt-4 list-disc space-y-1 pl-6">{about.certifications.map((c) => <li key={c}>{c}</li>)}</ul></div>
        )}
      </section>
    </>
  )
}
