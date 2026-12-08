import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '@/lib/gsap'

/** Moves its content at a different speed to the page scroll. speed: +30 drifts down, -30 drifts up (in percent of own height). */
export default function Parallax({ children, speed = 20, className }) {
  const wrap = useRef(null)
  const inner = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    gsap.fromTo(inner.current, { yPercent: -speed }, {
      yPercent: speed, ease: 'none',
      scrollTrigger: { trigger: wrap.current, start: 'top bottom', end: 'bottom top', scrub: true },
    })
  }, { scope: wrap })
  return (
    <div ref={wrap} className={className} style={{ overflow: 'hidden' }}>
      <div ref={inner} className="h-full w-full will-change-transform">{children}</div>
    </div>
  )
}
