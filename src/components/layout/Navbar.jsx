import { useEffect, useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X } from 'lucide-react'
import Logo from '@/components/ui/Logo'
import AnimatedButton from '@/components/motion/AnimatedButton'
import { cn } from '@/lib/utils'

const links = [
  { to: '/', label: 'Home' }, { to: '/about', label: 'About' }, { to: '/products', label: 'Products' },
  { to: '/farm', label: 'Our Farm' }, { to: '/quality', label: 'Quality' }, { to: '/gallery', label: 'Gallery' }, { to: '/book', label: 'Book a visit' }, { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 transition-all duration-500', scrolled ? 'bg-silt/90 py-2 shadow-sm backdrop-blur-md' : 'bg-transparent py-4')}>
      <nav aria-label="Main" className="mx-auto flex max-w-7xl items-center justify-between px-5">
        <Link to="/" aria-label="Patugo Farms home" className="flex items-center gap-3">
          <span className="grid h-14 w-14 place-items-center overflow-hidden rounded-full bg-white shadow"><Logo alt="" className="h-14 w-14" /></span>
          <span className={cn('font-display text-xl font-bold transition-colors', scrolled ? 'text-pond' : 'text-white')}>Patugo Farms</span>
        </Link>

        <ul className="hidden items-center gap-1 xl:flex">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.to === '/'} className={({ isActive }) => cn('relative block rounded-full px-3 py-2 text-[14px] font-semibold transition-colors', scrolled ? 'text-pond' : 'text-white', isActive ? '' : 'opacity-80 hover:opacity-100')}>
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId="nav-pill" className={cn('absolute inset-0 -z-10 rounded-full', scrolled ? 'bg-mist' : 'bg-white/15')} transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                    {l.label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <AnimatedButton to="/order" className="hidden min-h-11 px-5 py-2 sm:inline-flex">Place an order</AnimatedButton>
          <button aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}
            className={cn('grid h-12 w-12 place-items-center rounded-full xl:hidden', scrolled ? 'text-pond' : 'text-white')}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }} className="fixed inset-0 top-0 -z-10 bg-pond pt-28 xl:hidden">
            <ul className="flex flex-col gap-1 px-6">
              {[...links, { to: '/order', label: 'Place an order' }].map((l, i) => (
                <motion.li key={l.to} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.05 }}>
                  <NavLink to={l.to} end={l.to === '/'} onClick={() => setOpen(false)} className="block py-3 font-display text-3xl font-bold text-white">{l.label}</NavLink>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
