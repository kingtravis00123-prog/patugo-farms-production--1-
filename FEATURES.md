# Feature checklist: what is built, where, and what needs an outside account

Everything below is in the code. "Needs setup" means the code is finished but works only after you create an account or add a key (steps in README).

| Feature | Status | Where it lives |
|---|---|---|
| SEO page titles | Built | `src/App.jsx` (per-page titles), `src/lib/seo.js` |
| Meta descriptions | Built | `src/App.jsx` |
| Heading hierarchy (H1 to H3) | Built and tested | One H1 per page, no skipped levels. Checked by `src/test/site.test.jsx` |
| Image alt attributes | Built and tested | Every `<img>` has alt (decorative ones use empty alt). Tested |
| Canonical URLs | Built | `src/lib/seo.js` (needs `VITE_SITE_URL`) |
| Open Graph metadata | Built | `src/lib/seo.js`, `index.html` |
| Twitter/X Card metadata | Built | `src/lib/seo.js`, `index.html` |
| XML sitemap | Built | `scripts/seo.mjs` writes `public/sitemap.xml` on every build |
| robots.txt | Built | `scripts/seo.mjs` (blocks `/admin`) |
| Schema markup / JSON-LD | Built | LocalBusiness (`index.html`), FAQPage (home), ItemList + Product (products), BreadcrumbList (inner pages) |
| Custom 404 page | Built | `src/pages/Legal.jsx` (`NotFound`), marked noindex |
| Internal linking | Built | Breadcrumbs, "Keep exploring" cards (`RelatedLinks.jsx`), in-page calls to action, footer links |
| Redirect configuration | Built | `public/_redirects` (Netlify), `vercel.json` (Vercel) |
| Responsive design | Built and tested | Mobile-first Tailwind; overflow checked at 360 to 1920px in Playwright |
| Contact forms | Built | `src/pages/Contact.jsx` (saved to admin, email, CRM) |
| WhatsApp integration | Built | Floating button, order and booking confirmation, admin one-click chat |
| Google Maps embedding | Built | `src/pages/Contact.jsx` (no API key needed) |
| Cookie consent interface | Built and tested | `src/components/CookieConsent.jsx`, footer "Cookie settings" |
| Privacy Policy and Terms pages | Starter text | `src/pages/Legal.jsx`. **Needs a lawyer's review** |
| Security headers | Built | `public/_headers`, `vercel.json` (CSP, HSTS, frame, referrer, permissions) |
| Input validation and sanitisation | Built and tested | `src/lib/validate.js` in the browser; length, format and status checks in `supabase/schema.sql`; row-level security |
| Email sending integration | Built, needs setup | `supabase/functions/notify` with Resend. Owner alerts and customer confirmations |
| CRM integration | Built, needs setup | `notify` forwards every lead as JSON to any Zapier / Make / HubSpot / Zoho webhook (`CRM_WEBHOOK_URL`) |
| Booking system | Built, needs Supabase | `/book`: live availability, 3 per slot, Sundays closed, rules enforced in the database. Admin: Bookings |
| Payment gateway integration | Built, needs setup | Paystack payment links from the admin, with a signed webhook that marks orders paid (`supabase/functions/paystack-*`) |
| Google Ads / Meta / TikTok tracking | Built, needs IDs | `src/lib/tracking.js`. Loads only after marketing consent |
| Google Analytics 4 | Built, needs ID | Same file. Loads only after analytics consent |
| Newsletter integration | Built, needs setup | Subscribers stored in Supabase; optional Brevo sync in `notify` |
| Admin dashboard | Built | `/admin`: overview analytics, orders, bookings, products and stock, enquiries, customers, settings |

## Not built
Blog or news section, customer accounts, wholesale portal, order tracking page for customers, pre-rendering (server-side HTML), and automated newsletter campaigns (compose and send those in Brevo).
