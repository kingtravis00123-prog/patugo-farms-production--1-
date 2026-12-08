import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(cleanup)

// jsdom lacks these browser APIs, which GSAP and Motion use.
window.matchMedia ??= (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })
window.scrollTo = vi.fn()
class Obs { observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } }
window.IntersectionObserver ??= Obs
window.ResizeObserver ??= Obs
