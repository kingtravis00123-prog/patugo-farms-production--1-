import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Hero from '@/components/sections/Hero'
import Stats from '@/components/sections/Stats'
import ProductCard from '@/components/sections/ProductCard'
import Testimonials from '@/components/sections/Testimonials'
import Newsletter from '@/components/sections/Newsletter'
import FAQ from '@/components/sections/FAQ'
import HorizontalScroll from '@/components/animation/HorizontalScroll'
import TextReveal from '@/components/animation/TextReveal'
import ScrollReveal from '@/components/animation/ScrollReveal'
import Parallax from '@/components/animation/Parallax'
import TextGenerate from '@/components/ui/TextGenerate'
import Icon from '@/components/ui/Icon'
import AnimatedButton from '@/components/motion/AnimatedButton'
import Logo from '@/components/ui/Logo'
import { practices } from '@/data/site'
import { useProducts } from '@/hooks/useProducts'

export default function Home() {
  const products = useProducts()
  return (
    <>
      <Hero />
      <Stats />

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-28 lg:grid-cols-[1fr_0.8fr]">
        <div>
          <TextReveal text="A working catfish farm in Port Harcourt" className="text-4xl font-extrabold text-pond md:text-6xl" />
          <TextGenerate className="mt-6 text-xl leading-relaxed text-ink/85" words="Patugo Farms raises catfish and tilapia in clean, carefully managed ponds. We sell fresh fish, young fish for stocking and smoked fish, and we help new farmers get started. Visit the farm, call us, or order on WhatsApp." />
          <Link to="/about" className="mt-6 inline-flex items-center gap-2 font-semibold text-patugo-600 hover:gap-3 transition-all">About the farm <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <Parallax speed={8} className="mx-auto aspect-square w-full max-w-md rounded-[2rem] bg-white shadow-xl">
          <Logo className="h-full w-full p-6" />
        </Parallax>
      </section>

      <div className="bg-silt">
        <div className="mx-auto max-w-7xl px-5 pt-8">
          <TextReveal text="What we grow and supply" className="text-4xl font-extrabold text-pond md:text-5xl" />
          <p className="mt-3 text-ink/75">Scroll sideways through everything we offer.</p>
        </div>
        <HorizontalScroll className="flex min-h-[70vh] items-center py-12">
          {products.filter((c) => c.name !== 'Table-size tilapia').map((c) => (
            <div key={c.id} className="w-[300px] shrink-0 snap-start sm:w-[340px]"><ProductCard item={c} /></div>
          ))}
        </HorizontalScroll>
      </div>

      <section className="bg-pond py-28 text-white">
        <div className="mx-auto max-w-7xl px-5">
          <TextReveal text="Why customers buy from us" className="max-w-3xl text-4xl font-extrabold md:text-6xl" />
          <ScrollReveal className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {practices.slice(0, 4).map((p) => (
              <div key={p.id} className="rounded-3xl border border-white/15 bg-white/5 p-6">
                <Icon name={p.icon} className="h-8 w-8 text-reed" />
                <h3 className="mt-4 text-xl font-bold">{p.title}</h3>
                <p className="mt-2 text-white/75">{p.text}</p>
              </div>
            ))}
          </ScrollReveal>
          <AnimatedButton to="/quality" variant="ghost" className="mt-10">See how we farm</AnimatedButton>
        </div>
      </section>

      <Testimonials />

      <section className="mx-auto max-w-4xl px-5 py-28">
        <TextReveal text="Questions, answered" className="mb-8 text-4xl font-extrabold text-pond md:text-5xl" />
        <FAQ />
      </section>

      <section className="bg-patugo py-20 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-4xl font-extrabold md:text-5xl">Ready to order?</h2>
            <p className="mt-3 text-white/90">Restaurants, wholesalers, distributors and households are all welcome. Tell us what you need.</p>
            <div className="mt-6 flex flex-wrap gap-3"><AnimatedButton to="/order">Place an order</AnimatedButton><AnimatedButton to="/contact" variant="ghost">Contact us</AnimatedButton></div>
          </div>
          <div><p className="mb-3 font-semibold">Get farm news and fish-farming tips</p><Newsletter /></div>
        </div>
      </section>
    </>
  )
}
