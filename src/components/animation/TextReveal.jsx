import { useRef } from 'react'
import { gsap, useGSAP, prefersReducedMotion } from '@/lib/gsap'
import { cn } from '@/lib/utils'

/** Masked word-by-word headline reveal. Runs on scroll (default) or immediately (immediate). */
export default function TextReveal({ text, as: Tag = 'h2', className, immediate = false, delay = 0, stagger = 0.06 }) {
  const ref = useRef(null)
  useGSAP(() => {
    if (prefersReducedMotion()) return
    const words = ref.current.querySelectorAll('[data-w]')
    gsap.set(words, { yPercent: 110 })
    gsap.to(words, {
      yPercent: 0, duration: 1, ease: 'expo.out', stagger, delay,
      ...(immediate ? {} : { scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true } }),
    })
  }, { scope: ref, dependencies: [text] })

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
          <span data-w className={cn('inline-block will-change-transform')}>{w}&nbsp;</span>
        </span>
      ))}
    </Tag>
  )
}
