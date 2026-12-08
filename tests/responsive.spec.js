import { test, expect } from './fixtures.js'

const viewports = [{ w: 360, h: 740 }, { w: 768, h: 1024 }, { w: 1280, h: 800 }, { w: 1920, h: 1080 }]
const routes = ['/', '/products', '/contact', '/book', '/order']

for (const v of viewports) for (const r of routes) {
  test(`no horizontal overflow at ${v.w}px on ${r}`, async ({ page }) => {
    await page.setViewportSize({ width: v.w, height: v.h })
    await page.goto(r)
    await page.waitForTimeout(1200) // let entrance animations settle
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(1)
  })
}
