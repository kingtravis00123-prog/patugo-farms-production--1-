import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '@/lib/gsap'
import TextReveal from '@/components/animation/TextReveal'
import Spotlight from '@/components/ui/Spotlight'
import PondBackground from '@/components/ui/PondBackground'
import Logo from '@/components/ui/Logo'
import AnimatedButton from '@/components/motion/AnimatedButton'
import { site } from '@/data/site'

export default function Hero() {
  const root = useRef(null)
  // One orchestrated entrance: logo rises out of the water, copy and buttons follow, then the logo floats gently.
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
    tl.from('[data-hero-logo]', { scale: 0.6, opacity: 0, yPercent: 14, duration: 1.6 })
      .from('[data-hero-copy]', { opacity: 0, y: 24, duration: 1, stagger: 0.12 }, 0.9)
      .from('[data-hero-cta] > *', { opacity: 0, y: 20, duration: 0.8, stagger: 0.1 }, 1.2)
    gsap.to('[data-hero-logo]', { y: -12, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.8 })
    gsap.to('[data-hero-bg]', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
  }, { scope: root })

  return (
    <section ref={root} className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-pond text-white">
      <div data-hero-bg className="absolute inset-0 -z-10">
        {site.heroVideo
          ? <video className="h-full w-full object-cover opacity-40" src={site.heroVideo} autoPlay muted loop playsInline />
          : <PondBackground />}
      </div>
      <Spotlight className="-left-40 -top-40 md:-top-20 md:left-60" />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-5 pb-16 pt-32 lg:grid-cols-[1.25fr_0.75fr]">
        <div>
          <TextReveal as="h1" immediate delay={0.5} text="Fresh, healthy, quality fish. From our farm to your table." className="text-[clamp(2.6rem,7vw,5.6rem)] font-extrabold" />
          <p data-hero-copy className="mt-6 max-w-xl text-lg text-white/85">
            Patugo Farms raises catfish in Port Harcourt, Rivers State. Buy table-size fish, fingerlings, juveniles and smoked fish straight from the farm, for your table, your restaurant or your own ponds.
          </p>
          <div data-hero-cta className="mt-9 flex flex-wrap gap-3">
            <AnimatedButton to="/products">Explore our products</AnimatedButton>
            <AnimatedButton to="/order" variant="green">Place an order</AnimatedButton>
            <AnimatedButton to="/contact" variant="ghost">Contact us</AnimatedButton>
          </div>
        </div>

        <div data-hero-logo className="relative mx-auto aspect-square w-[min(70vw,380px)] rounded-full">
          <span className="absolute -inset-6 rounded-full border border-reed/30 animate-ripple" />
          <span className="absolute -inset-6 rounded-full border border-reed/30 animate-ripple [animation-delay:-3s]" />
          <Logo variant="dark" className="relative h-full w-full" />
        </div>
      </div>
    </section>
  )
}
