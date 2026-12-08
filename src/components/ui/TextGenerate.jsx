import { motion, stagger, useAnimate, useInView } from 'motion/react'
import { useEffect } from 'react'
import { cn } from '@/lib/utils'

/** Aceternity-style "text generate": words fade in from blur one after another when scrolled into view. */
export default function TextGenerate({ words, className }) {
  const [scope, animate] = useAnimate()
  const inView = useInView(scope, { once: true, margin: '-10% 0px' })
  useEffect(() => {
    if (inView) animate('span', { opacity: 1, filter: 'blur(0px)' }, { duration: 0.6, delay: stagger(0.05) })
  }, [inView, animate])
  return (
    <p ref={scope} className={cn(className)}>
      {words.split(' ').map((w, i) => (
        <motion.span key={i} className="inline-block" initial={{ opacity: 0, filter: 'blur(8px)' }}>{w}&nbsp;</motion.span>
      ))}
    </p>
  )
}
