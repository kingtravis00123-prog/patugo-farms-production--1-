import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin, Clock } from 'lucide-react'
import Logo from '@/components/ui/Logo'
import Social from '@/components/ui/Social'
import { site, waLink } from '@/data/site'
import { openCookieSettings } from '@/lib/consent'

export default function Footer() {
  const socials = Object.entries(site.socials).filter(([, url]) => url)
  return (
    <footer className="relative overflow-hidden bg-pond text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Logo variant="dark" className="-ml-3 h-40 w-40" />
          <p className="mt-2 text-white/80">{site.tagline}</p>
          <div className="mt-6 flex gap-3">
            <a href={waLink()} aria-label="Chat on WhatsApp" className="grid h-11 w-11 place-items-center rounded-full bg-white/10 transition hover:bg-patugo"><Social name="whatsapp" /></a>
            {socials.map(([n, url]) => (
              <a key={n} href={url} target="_blank" rel="noreferrer" aria-label={n} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 transition hover:bg-patugo"><Social name={n} /></a>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-bold">Explore</h2>
          <ul className="mt-4 space-y-2 text-white/80">
            {[['/products', 'Products'], ['/order', 'Place an order'], ['/book', 'Book a farm visit'], ['/about', 'About us'], ['/farm', 'Our farm'], ['/quality', 'Quality and sustainability'], ['/gallery', 'Gallery'], ['/contact', 'Contact'], ['/privacy', 'Privacy policy'], ['/terms', 'Terms of service']].map(([to, l]) => (
              <li key={to}><Link className="hover:text-reed" to={to}>{l}</Link></li>
            ))}
            <li><button type="button" onClick={openCookieSettings} className="hover:text-reed">Cookie settings</button></li>
          </ul>
        </div>
        <div>
          <h2 className="text-xl font-bold">Visit or call</h2>
          <ul className="mt-4 space-y-3 text-white/80">
            <li className="flex gap-3"><MapPin className="mt-1 h-5 w-5 shrink-0 text-reed" />{site.address}</li>
            <li className="flex gap-3"><Phone className="mt-1 h-5 w-5 shrink-0 text-reed" />
              <span>{site.phones.map((p, i) => <a key={p} className="hover:text-reed" href={`tel:${p}`}>{p}{i < site.phones.length - 1 ? ', ' : ''}</a>)}</span></li>
            <li className="flex gap-3"><Mail className="mt-1 h-5 w-5 shrink-0 text-reed" /><a className="break-all hover:text-reed" href={`mailto:${site.email}`}>{site.email}</a></li>
            <li className="flex gap-3"><Clock className="mt-1 h-5 w-5 shrink-0 text-reed" /><span>{site.hours.map((h) => <span key={h.days} className="block">{h.days}: {h.time}</span>)}</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-sm text-white/60">© {new Date().getFullYear()} {site.name}. All rights reserved.</div>
    </footer>
  )
}
