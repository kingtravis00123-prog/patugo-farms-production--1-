import { test as base, expect } from '@playwright/test'

// Pre-answers the cookie banner so it never covers buttons during tests.
export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.addInitScript(() => localStorage.setItem('patugo-consent-v1', JSON.stringify({ analytics: false, marketing: false, ts: 1 })))
    await provide(page)
  },
})
export { expect }
