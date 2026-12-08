import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

const styles = {
  primary: 'bg-amber text-pond hover:bg-[#f1b24f]',
  green: 'bg-patugo text-white hover:bg-patugo-600',
  ghost: 'border border-current/40 text-current hover:border-current',
}
const MotionLink = motion.create(Link)

/** Button with press feedback and a sliding fill. Renders a router Link (to), an anchor (href) or a button. */
export default function AnimatedButton({ to, href, variant = 'primary', className, children, ...rest }) {
  const cls = cn('relative inline-flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-full px-7 py-3 text-base font-semibold transition-colors', styles[variant], className)
  const anim = { whileHover: { y: -2 }, whileTap: { scale: 0.96 }, transition: { type: 'spring', stiffness: 400, damping: 22 } }
  if (to) return <MotionLink to={to} className={cls} {...anim} {...rest}>{children}</MotionLink>
  if (href) return <motion.a href={href} className={cls} {...anim} {...rest}>{children}</motion.a>
  return <motion.button className={cls} {...anim} {...rest}>{children}</motion.button>
}
