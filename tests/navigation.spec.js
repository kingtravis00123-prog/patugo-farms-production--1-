import { test, expect } from './fixtures.js'

const pages = ['/', '/about', '/products', '/farm', '/quality', '/gallery', '/contact', '/order', '/book']

for (const path of pages) {
  test(`page ${path} loads with an h1 and no console errors`, async ({ page }) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(errors).toEqual([])
  })
}

test('primary navigation moves between pages', async ({ page, isMobile }) => {
  await page.goto('/')
  if (isMobile || (page.viewportSize()?.width ?? 1280) < 1280) await page.getByRole('button', { name: /open menu/i }).click()
  await page.getByRole('link', { name: 'Products', exact: true }).first().click()
  await expect(page).toHaveURL(/\/products/)
})

test('hero buttons work', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /explore our products/i }).click()
  await expect(page).toHaveURL(/\/products/)
})
