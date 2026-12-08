import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '@/lib/gsap'

export default function CountUp({ to, suffix = '', className }) {
  const ref = useRef(null)
  useGSAP(() => {
    const el = ref.current
    if (prefersReducedMotion()) { el.textContent = to + suffix; return }
    const o = { v: 0 }
    gsap.to(o, { v: to, duration: 2, ease: 'power2.out', snap: { v: 1 },
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => { el.textContent = o.v + suffix } })
  }, { scope: ref })
  return <span ref={ref} className={className}>0{suffix}</span>
}
