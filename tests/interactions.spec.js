import { test, expect } from './fixtures.js'

test('FAQ accordion expands and collapses', async ({ page }) => {
  await page.goto('/')
  const q = page.getByRole('button', { name: /Do you supply restaurants/i })
  await q.scrollIntoViewIfNeeded()
  await q.click()
  await expect(q).toHaveAttribute('aria-expanded', 'true')
  await q.click()
  await expect(q).toHaveAttribute('aria-expanded', 'false')
})

test('order form builds a WhatsApp link with the entered details', async ({ page, context }) => {
  await context.route('https://wa.me/**', (route) => route.fulfill({ status: 200, body: 'ok' }))
  await page.goto('/order')
  await page.getByLabel('Your name').fill('Test Buyer')
  await page.getByLabel('Phone number').fill('08000000000')
  await page.getByLabel(/Quantity/).fill('20 kg')
  const [popup] = await Promise.all([context.waitForEvent('page'), page.getByRole('button', { name: /send order on whatsapp/i }).click()])
  await popup.waitForURL(/wa\.me/)
  expect(popup.url()).toContain('wa.me/2349034296519')
  expect(decodeURIComponent(popup.url())).toContain('Test Buyer')
})

test('contact page shows phone, email, hours and map', async ({ page }) => {
  await page.goto('/contact')
  await expect(page.getByRole('link', { name: '09034296519' }).first()).toBeVisible()
  await expect(page.getByRole('link', { name: 'patugofarm001@gmail.com' }).first()).toBeVisible()
  await expect(page.getByText('7:00am to 5:00pm').first()).toBeVisible()
  await expect(page.locator('iframe[title*="map"]')).toBeVisible()
})

test('gallery filter works', async ({ page }) => {
  await page.goto('/gallery')
  await page.getByRole('tab', { name: 'Ponds' }).click()
  await expect(page.getByText(/Grow-out pond/)).toBeVisible()
  await expect(page.getByText(/Fingerlings/)).toHaveCount(0)
})
