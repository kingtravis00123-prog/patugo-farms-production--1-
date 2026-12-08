import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '@/App'
import { site, waLink } from '@/data/site'

const routes = ['/', '/about', '/products', '/farm', '/quality', '/gallery', '/contact', '/order', '/privacy', '/terms', '/does-not-exist']

describe('every public route renders', () => {
  for (const path of routes) {
    it(`${path} renders an h1 without errors`, async () => {
      const err = vi.spyOn(console, 'error').mockImplementation(() => {})
      render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
      expect(await screen.findByRole('heading', { level: 1 })).toBeTruthy()
      expect(err).not.toHaveBeenCalled()
      err.mockRestore()
    })
  }
})

describe('business details', () => {
  it('uses the supplied contact details', () => {
    expect(site.phones).toEqual(['09034296519', '07077463224'])
    expect(site.email).toBe('patugofarm001@gmail.com')
    expect(waLink('hi')).toBe('https://wa.me/2349034296519?text=hi')
  })
  it('contact page shows the phone number, email and hours', async () => {
    render(<MemoryRouter initialEntries={['/contact']}><App /></MemoryRouter>)
    expect((await screen.findAllByText('09034296519')).length).toBeGreaterThan(0)
    expect(screen.getAllByText('patugofarm001@gmail.com').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/7:00am to 5:00pm/).length).toBeGreaterThan(0)
  })
})

describe('admin', () => {
  it('explains that the backend is not configured instead of crashing', async () => {
    render(<MemoryRouter initialEntries={['/admin']}><App /></MemoryRouter>)
    expect(await screen.findByText(/backend is not configured/i)).toBeTruthy()
  })
})
