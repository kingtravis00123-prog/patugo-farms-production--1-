import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useLocation } from 'react-router-dom'
import Logo from '@/components/ui/Logo'

/**
 * Route transition: a pond-green curtain sweeps up over the page with the logo, the route swaps behind it,
 * then the curtain lifts away. Wrap <Routes> with this.
 */
export default function PageTransition({ children }) {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
        {children}
        <motion.div className="pointer-events-none fixed inset-0 z-[90] grid place-items-center bg-pond"
          initial={{ clipPath: 'inset(0 0 0 0)' }} animate={{ clipPath: 'inset(0 0 100% 0)' }} exit={{ clipPath: 'inset(0 0 0 0)' }}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }} aria-hidden="true">
          <Logo variant="dark" className="h-28 w-28" />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
