import PageHeader from '@/components/sections/PageHeader'
import ProductCard from '@/components/sections/ProductCard'
import ScrollReveal from '@/components/animation/ScrollReveal'
import AnimatedButton from '@/components/motion/AnimatedButton'
import { useProducts } from '@/hooks/useProducts'
import { useJsonLd } from '@/lib/seo'

export default function Products() {
  const products = useProducts()
  const visibleProducts = products.filter((c) => c.name !== 'Table-size tilapia')
  useJsonLd('products', {
    '@context': 'https://schema.org', '@type': 'ItemList',
    itemListElement: visibleProducts.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: {
      '@type': 'Product', name: p.name, description: p.blurb, brand: { '@type': 'Brand', name: 'Patugo Farms' },
      ...(p.price != null ? { offers: { '@type': 'Offer', priceCurrency: 'NGN', price: String(p.price), availability: p.in_stock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } } : {}),
    } })),
  })
  return (
    <>
      <PageHeader title="Our products and services" intro="Catfish and tilapia for the table, young fish for stocking, smoked fish, and support for fish farmers. Prices change with size and season, so ask us for today's price." />
      <section className="mx-auto max-w-7xl px-5 py-20">
        <ScrollReveal className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((c) => <ProductCard key={c.id} item={c} heading="h2" />)}
        </ScrollReveal>
        <div className="mt-16 rounded-3xl bg-pond p-10 text-white">
          <h2 className="text-3xl font-extrabold">Buying in bulk?</h2>
          <p className="mt-2 text-white/85">Wholesalers, restaurants and distributors can ask for regular supply. Tell us your quantity and schedule.</p>
          <AnimatedButton to="/order" className="mt-6">Request a quote</AnimatedButton>
        </div>
      </section>
    </>
  )
}
