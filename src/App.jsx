import { lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/layout/WhatsAppButton'
import PageTransition from '@/components/motion/PageTransition'
import Home from '@/pages/Home'
import RelatedLinks from '@/components/sections/RelatedLinks'
import CookieConsent from '@/components/CookieConsent'
import TrackingManager from '@/components/layout/TrackingManager'
import { useSeo, useJsonLd } from '@/lib/seo'
import { faqs } from '@/data/site'

const About = lazy(() => import('@/pages/About'))
const Products = lazy(() => import('@/pages/Products'))
const Farm = lazy(() => import('@/pages/Farm'))
const Quality = lazy(() => import('@/pages/Quality'))
const Gallery = lazy(() => import('@/pages/Gallery'))
const Contact = lazy(() => import('@/pages/Contact'))
const Order = lazy(() => import('@/pages/Order'))
const Privacy = lazy(() => import('@/pages/Legal').then((m) => ({ default: m.Privacy })))
const Terms = lazy(() => import('@/pages/Legal').then((m) => ({ default: m.Terms })))
const PaymentComplete = lazy(() => import('@/pages/Legal').then((m) => ({ default: m.PaymentComplete })))
const Book = lazy(() => import('@/pages/Book'))
const NotFound = lazy(() => import('@/pages/Legal').then((m) => ({ default: m.NotFound })))
const AdminApp = lazy(() => import('@/admin/AdminApp'))

const seo = {
  '/': { description: 'Patugo Farms Ltd is a catfish farm in Port Harcourt, Rivers State. Buy table-size catfish, fingerlings, juveniles, broodstock and smoked fish.' },
  '/about': { title: 'About us', description: 'Who we are, our mission, values and how Patugo Farms raises catfish in Port Harcourt.' },
  '/products': { title: 'Catfish, fingerlings and smoked fish', description: 'Table-size catfish and tilapia, fingerlings, juveniles, smoked fish, broodstock and fish farming services from Patugo Farms.' },
  '/farm': { title: 'Inside the farm', description: 'Ponds, hatchery, feeding, water management, harvesting and storage at Patugo Farms.' },
  '/quality': { title: 'Quality and sustainability', description: 'How we manage water quality, fish health, feeding, biosecurity and the environment at Patugo Farms.' },
  '/gallery': { title: 'Gallery', description: 'Photos of the ponds, harvests, hatchery and products at Patugo Farms.' },
  '/contact': { title: 'Contact and location', description: 'Call, WhatsApp or visit Patugo Farms at Rumuebekwe Estate, Port Harcourt. Open Monday to Saturday, 7am to 5pm.' },
  '/book': { title: 'Book a farm visit', description: 'Book a farm visit, fish pickup, training session or business meeting at Patugo Farms in Port Harcourt.' },
  '/payment/complete': { title: 'Payment received', description: 'Thank you for your payment to Patugo Farms.', noindex: true },
  '/order': { title: 'Place an order', description: 'Order catfish, fingerlings, juveniles or smoked fish from Patugo Farms.' },
  '/privacy': { title: 'Privacy policy', description: 'How Patugo Farms handles your information.' },
  '/terms': { title: 'Terms of service', description: 'Terms for buying from Patugo Farms.' },
}

function RouteSeo() {
  const { pathname } = useLocation()
  const page = seo[pathname]
  useSeo({ title: page?.title ?? 'Page not found', description: page?.description, path: pathname, noindex: !page || page.noindex })
  // FAQ structured data on the homepage (same questions as the visible FAQ)
  useJsonLd('faq', pathname === '/' ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null)
  return null
}

export default function App() {
  const location = useLocation()
  if (location.pathname.startsWith('/admin')) {
    return <Suspense fallback={<p className="p-10">Loading…</p>}><AdminApp /></Suspense>
  }
  return (
    // reducedMotion="user" makes Motion honour the visitor's "reduce motion" setting
    <MotionConfig reducedMotion="user">
      <RouteSeo />
      <TrackingManager />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-amber focus:px-4 focus:py-2">Skip to content</a>
      <Navbar />
      <main id="main">
        <PageTransition>
          <Suspense fallback={<div className="min-h-screen" />}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/products" element={<Products />} />
              <Route path="/farm" element={<Farm />} />
              <Route path="/quality" element={<Quality />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/order" element={<Order />} />
              <Route path="/book" element={<Book />} />
              <Route path="/payment/complete" element={<PaymentComplete />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <RelatedLinks path={location.pathname} />
        </PageTransition>
      </main>
      <Footer />
      <WhatsAppButton />
      <CookieConsent />
    </MotionConfig>
  )
}
