import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '@/lib/gsap'

/**
 * Pins the section and scrolls its track sideways on desktop. On mobile or reduced motion it
 * becomes a normal swipeable row, so nothing is lost on small screens.
 */
export default function HorizontalScroll({ children, className }) {
  const section = useRef(null)
  const track = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px)', () => {
      const distance = () => track.current.scrollWidth - window.innerWidth + 96
      gsap.to(track.current, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: { trigger: section.current, pin: true, scrub: 0.6, start: 'top top', end: () => `+=${distance()}`, invalidateOnRefresh: true },
      })
    })
    return () => mm.revert()
  }, { scope: section })
  return (
    <section ref={section} className={className}>
      <div ref={track} className="flex gap-6 overflow-x-auto px-6 pb-4 lg:w-max lg:overflow-visible lg:px-12 snap-x">
        {children}
      </div>
    </section>
  )
}
