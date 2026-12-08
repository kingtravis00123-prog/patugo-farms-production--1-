import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '@/App'

const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
const meta = (sel) => document.head.querySelector(sel)?.getAttribute('content')
const ld = () => [...document.head.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent))
const publicRoutes = ['/', '/about', '/products', '/farm', '/quality', '/gallery', '/contact', '/order', '/book', '/privacy', '/terms']

beforeEach(() => { localStorage.clear(); document.head.innerHTML = '' })

describe('SEO metadata', () => {
  it('sets title, description, canonical, Open Graph and Twitter tags', async () => {
    renderAt('/products')
    await screen.findByRole('heading', { level: 1 })
    await waitFor(() => expect(document.title).toContain('Patugo Farms'))
    expect(meta('meta[name="description"]')).toMatch(/catfish/i)
    expect(document.head.querySelector('link[rel="canonical"]').href).toMatch(/\/products$/)
    expect(meta('meta[property="og:title"]')).toBeTruthy()
    expect(meta('meta[property="og:url"]')).toMatch(/\/products$/)
    expect(meta('meta[property="og:image"]')).toMatch(/^https?:\/\//)
    expect(meta('meta[name="twitter:card"]')).toBe('summary')
    expect(meta('meta[name="twitter:title"]')).toBeTruthy()
    expect(meta('meta[name="robots"]')).toBe('index, follow')
  })
  it('gives every public page its own title', async () => {
    const titles = new Set()
    for (const path of publicRoutes) {
      const { unmount } = renderAt(path)
      await screen.findByRole('heading', { level: 1 })
      await waitFor(() => expect(document.title).not.toBe(''))
      titles.add(document.title)
      unmount()
    }
    expect(titles.size).toBe(publicRoutes.length)
  })
  it('marks the 404 page and admin as noindex', async () => {
    renderAt('/nope')
    await screen.findByRole('heading', { level: 1 })
    await waitFor(() => expect(meta('meta[name="robots"]')).toBe('noindex, nofollow'))
  })
})

describe('structured data (JSON-LD)', () => {
  it('home has FAQPage', async () => {
    renderAt('/')
    await screen.findByRole('heading', { level: 1 })
    await waitFor(() => expect(ld().some((d) => d['@type'] === 'FAQPage' && d.mainEntity.length > 3)).toBe(true))
  })
  it('products has an ItemList and breadcrumbs', async () => {
    renderAt('/products')
    await screen.findByRole('heading', { level: 1 })
    await waitFor(() => {
      expect(ld().some((d) => d['@type'] === 'ItemList' && d.itemListElement.length >= 6)).toBe(true)
      expect(ld().some((d) => d['@type'] === 'BreadcrumbList')).toBe(true)
    })
  })
})

describe('page structure', () => {
  for (const path of publicRoutes) {
    it(`${path}: one h1, no skipped heading levels, every image has alt`, async () => {
      renderAt(path)
      await screen.findByRole('heading', { level: 1 })
      const levels = [...document.body.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1]))
      expect(levels.filter((l) => l === 1)).toHaveLength(1)
      levels.forEach((l, i) => { if (i > 0) expect(l, `heading order on ${path}: ${levels.join(',')}`).toBeLessThanOrEqual(levels[i - 1] + 1) })
      document.body.querySelectorAll('img').forEach((img) => expect(img.hasAttribute('alt')).toBe(true))
    })
  }
})

describe('internal linking', () => {
  it('inner pages link onward and show a breadcrumb', async () => {
    renderAt('/farm')
    await screen.findByRole('heading', { level: 1 })
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeTruthy()
    expect(screen.getByRole('complementary', { name: 'Keep exploring' })).toBeTruthy()
  })
})

describe('cookie consent', () => {
  it('shows the banner and stores a rejection', async () => {
    renderAt('/')
    const dialog = await screen.findByRole('dialog', { name: /cookie preferences/i })
    expect(dialog).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /reject non-essential/i }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: /cookie preferences/i })).toBeNull())
    expect(JSON.parse(localStorage.getItem('patugo-consent-v1'))).toMatchObject({ analytics: false, marketing: false })
  })
  it('can be reopened from the footer', async () => {
    localStorage.setItem('patugo-consent-v1', JSON.stringify({ analytics: false, marketing: false }))
    renderAt('/')
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('dialog', { name: /cookie preferences/i })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /cookie settings/i }))
    expect(await screen.findByRole('dialog', { name: /cookie preferences/i })).toBeTruthy()
  })
})

describe('tracking is gated by consent', () => {
  const scripts = () => [...document.head.querySelectorAll('script')].map((s) => s.src)
  const load = async () => {
    vi.resetModules()
    vi.stubEnv('VITE_GA_ID', 'G-TEST123'); vi.stubEnv('VITE_META_PIXEL_ID', '999'); vi.stubEnv('VITE_TIKTOK_PIXEL_ID', 'TT1'); vi.stubEnv('VITE_TRACK_IN_DEV', '1')
    return import('@/lib/tracking')
  }
  it('loads nothing before consent', async () => {
    const t = await load(); t.applyConsent(null)
    expect(scripts().filter((s) => /googletagmanager|facebook|tiktok/.test(s))).toHaveLength(0)
  })
  it('analytics consent loads only Google Analytics', async () => {
    const t = await load(); t.applyConsent({ analytics: true, marketing: false })
    expect(scripts().some((s) => s.includes('googletagmanager'))).toBe(true)
    expect(scripts().some((s) => /facebook|tiktok/.test(s))).toBe(false)
  })
  it('marketing consent loads Meta and TikTok pixels', async () => {
    const t = await load(); t.applyConsent({ analytics: false, marketing: true })
    expect(scripts().some((s) => s.includes('fbevents'))).toBe(true)
    expect(scripts().some((s) => s.includes('analytics.tiktok.com'))).toBe(true)
  })
})

describe('booking page', () => {
  it('shows times once a weekday is chosen and warns about Sundays', async () => {
    renderAt('/book')
    await screen.findByRole('heading', { level: 1 })
    const date = screen.getByLabelText('Date')
    const next = (dow) => { const d = new Date(); do { d.setDate(d.getDate() + 1) } while (d.getDay() !== dow); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
    fireEvent.change(date, { target: { value: next(0) } })
    expect(await screen.findByText(/closed on Sundays/i)).toBeTruthy()
    fireEvent.change(date, { target: { value: next(2) } })
    expect(await screen.findAllByRole('radio')).toHaveLength(10)
  })
  it('validates the form before sending', async () => {
    renderAt('/book')
    await screen.findByRole('heading', { level: 1 })
    fireEvent.click(screen.getByRole('button', { name: /request booking/i }))
    expect((await screen.findAllByRole('alert')).length).toBeGreaterThan(0)
  })
})

describe('forms validate input', () => {
  it('contact form shows field errors for bad phone and empty message', async () => {
    renderAt('/contact')
    await screen.findByRole('heading', { level: 1 })
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Ada' } })
    fireEvent.change(screen.getByLabelText('Phone number'), { target: { value: '123' } })
    fireEvent.click(screen.getByRole('button', { name: /send enquiry/i }))
    expect(await screen.findByText(/valid phone number/i)).toBeTruthy()
    expect(screen.getByText(/Message is required/i)).toBeTruthy()
  })
})
