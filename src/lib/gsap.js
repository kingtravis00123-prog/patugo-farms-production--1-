import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

// Register once. Import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap' everywhere.
gsap.registerPlugin(ScrollTrigger, useGSAP)
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
export { gsap, ScrollTrigger, useGSAP }
