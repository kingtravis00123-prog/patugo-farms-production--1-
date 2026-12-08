import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '@/lib/gsap'

/** Reveals direct children in a staggered batch as they enter the viewport. */
export default function ScrollReveal({ children, className, y = 36, stagger = 0.1, as: Tag = 'div' }) {
  const ref = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const items = gsap.utils.toArray(ref.current.children)
    gsap.set(items, { opacity: 0, y })
    gsap.to(items, {
      opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger,
      scrollTrigger: { trigger: ref.current, start: 'top 82%', once: true },
    })
  }, { scope: ref })
  return <Tag ref={ref} className={className}>{children}</Tag>
}
