import { test } from './fixtures.js'

// Basic visual inspection: saves full-page screenshots to /screenshots for you to review by eye.
// Run with: npm run test:visual   (add `expect(page).toHaveScreenshot()` later for automatic diffing)
const routes = ['/', '/about', '/products', '/farm', '/quality', '/gallery', '/contact', '/order', '/book']
for (const r of routes) {
  test(`screenshot ${r}`, async ({ page }, info) => {
    await page.goto(r)
    await page.waitForTimeout(2000)
    await page.screenshot({ path: `screenshots/${info.project.name}${r === '/' ? '-home' : r.replace('/', '-')}.png`, fullPage: true })
  })
}
