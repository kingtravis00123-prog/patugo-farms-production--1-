import { test, expect } from '@playwright/test'
import { test as withConsent } from './fixtures.js'

test.describe('cookie consent', () => {
  test('banner appears, can reject, and does not come back after reload', async ({ page }) => {
    await page.goto('/')
    const banner = page.getByRole('dialog', { name: /cookie preferences/i })
    await expect(banner).toBeVisible()
    await banner.getByRole('button', { name: /reject non-essential/i }).click()
    await expect(banner).toBeHidden()
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(banner).toBeHidden()
  })
  test('no tracking scripts load before consent', async ({ page }) => {
    const requests = []
    page.on('request', (r) => requests.push(r.url()))
    await page.goto('/')
    await page.waitForTimeout(1500)
    expect(requests.filter((u) => /googletagmanager|connect\.facebook|analytics\.tiktok/.test(u))).toEqual([])
  })
})

withConsent.describe('SEO and error pages', () => {
  withConsent('homepage has title, canonical, description and structured data', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/Patugo Farms/)
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1)
    await expect(page.locator('meta[name="description"]')).toHaveCount(1)
    expect(await page.locator('script[type="application/ld+json"]').count()).toBeGreaterThan(0)
  })
  withConsent('unknown URL shows the custom 404 page', async ({ page }) => {
    await page.goto('/this-page-does-not-exist')
    await expect(page.getByRole('heading', { level: 1, name: /page not found/i })).toBeVisible()
  })
  withConsent('sitemap.xml and robots.txt are served', async ({ request }) => {
    expect((await request.get('/sitemap.xml')).ok()).toBeTruthy()
    expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap:')
  })
})

withConsent.describe('booking', () => {
  withConsent('shows time slots for a weekday and blocks Sundays', async ({ page }) => {
    await page.goto('/book')
    const nextDay = (dow) => { const d = new Date(); do { d.setDate(d.getDate() + 1) } while (d.getDay() !== dow); return d.toISOString().slice(0, 10) }
    await page.getByLabel('Date').fill(nextDay(0))
    await expect(page.getByText(/closed on Sundays/i)).toBeVisible()
    await page.getByLabel('Date').fill(nextDay(3))
    await expect(page.getByRole('radio')).toHaveCount(10)
  })
  withConsent('rejects an invalid phone number', async ({ page }) => {
    await page.goto('/contact')
    await page.getByLabel('Your name').fill('Test')
    await page.getByLabel('Phone number').fill('123')
    await page.getByLabel('Message').fill('Hello there')
    await page.getByRole('button', { name: /send enquiry/i }).click()
    await expect(page.getByText(/valid phone number/i)).toBeVisible()
  })
})
