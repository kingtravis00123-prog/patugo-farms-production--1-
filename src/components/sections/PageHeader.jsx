import { useLocation } from 'react-router-dom'
import TextReveal from '@/components/animation/TextReveal'
import PondBackground from '@/components/ui/PondBackground'
import Breadcrumbs from '@/components/sections/Breadcrumbs'

export default function PageHeader({ title, intro, crumb }) {
  const { pathname } = useLocation()
  return (
    <header className="relative isolate overflow-hidden bg-pond px-5 pb-20 pt-40 text-white">
      <div className="absolute inset-0 -z-10"><PondBackground /></div>
      <div className="mx-auto max-w-7xl">
        <Breadcrumbs title={crumb || title} path={pathname} />
        <TextReveal as="h1" immediate text={title} className="text-[clamp(2.4rem,6vw,4.8rem)] font-extrabold" />
        {intro && <p className="mt-5 max-w-2xl text-lg text-white/85">{intro}</p>}
      </div>
    </header>
  )
}
