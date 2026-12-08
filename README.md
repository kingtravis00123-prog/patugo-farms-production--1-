# Patugo Farms: website, booking, payments and admin

React 19 + Vite 8 + Tailwind 4, GSAP and Motion animation, Supabase backend (optional), Paystack payments, Vitest and Playwright tests.
See `FEATURES.md` for the full feature list and `DESIGN_SYSTEM.md` for the design rules.

## 1. Run it locally
```bash
npm install
npx playwright install        # only for end-to-end tests
cp .env.example .env          # fill in values as you set things up
npm run dev                   # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server. Sample testimonials and team cards show (badged) and are hidden in production. |
| `npm run build` | Writes sitemap and robots for your domain, then builds to `dist/`. |
| `npm run preview` | Serves the production build locally. |
| `npm run lint` | ESLint. |
| `npm test` | Unit and render tests (52): every page, SEO tags, structured data, heading order, alt text, cookie consent, tracking gating, validation, booking, and the admin dashboard against a mock database. |
| `npm run test:e2e` | Playwright in desktop, tablet and mobile browsers. |
| `npm run test:visual` | Full-page screenshots in `screenshots/` for you to review. |

## 2. Add your real content (`src/data/site.js`)
Social links (empty ones hide), stats (`null` hides), testimonials, About story, team, milestones, certifications. Only add what you can prove. Photos go in `public/media/` as WebP under about 200 KB each. Set `heroVideo` for a hero video. Replace the JPG logos in `public/logos/` with transparent SVG or PNG when you have them. Have a lawyer review `src/pages/Legal.jsx` and fill in the dates.

## 3. Backend: orders, bookings, inventory, admin (Supabase)
Without this the site still works: orders and bookings go to WhatsApp, forms open the visitor's email app.

1. Create a free project at supabase.com.
2. **SQL Editor**: paste all of `supabase/schema.sql`, then **Run**. (Safe to run again on a database made from an earlier version; it adds new columns and tables. The stricter phone and email checks apply to newly created tables.)
3. **Authentication > Users > Add user** with your email and a strong password.
4. Run: `insert into admins (user_id) select id from auth.users where email = 'YOUR-ADMIN-EMAIL';`
5. **Project Settings > API**: put the Project URL and the `anon` public key in `.env` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never use the `service_role` key in the website.
6. **Authentication > Sign In / Providers**: turn off public sign-ups.
7. Restart `npm run dev`, open `/admin`, sign in, and set prices and quantities under Products.

Security model: the browser holds only the public key. Row Level Security lets visitors submit orders, enquiries, bookings and subscriptions and read active products, and lets only admins read or change anything else. Booking rules (future dates, no Sundays, valid slots, 3 per slot) are enforced inside the database.

## 4. Email, CRM, newsletter and payments (Supabase Edge Functions)
These need outside accounts, so they are optional and separate from the website. The code is in `supabase/functions/`.

**Accounts you need (all have free or test tiers):** Resend (email), Paystack (payments), optionally Brevo (newsletter) and Zapier or Make (CRM).

```bash
npm install -g supabase            # or use npx supabase
supabase login
supabase link --project-ref YOUR_PROJECT_REF
cp supabase/secrets.example.env supabase/secrets.env     # fill it in. This file is git-ignored.
supabase secrets set --env-file supabase/secrets.env
supabase functions deploy notify --no-verify-jwt
supabase functions deploy paystack-webhook --no-verify-jwt
supabase functions deploy paystack-init
```

**Email and CRM (`notify`)**
1. Supabase dashboard > **Database > Webhooks > Create**. Make four, one each for `orders`, `enquiries`, `bookings`, `subscribers`: event **Insert**, type HTTP request, method POST, URL `https://YOUR_PROJECT_REF.supabase.co/functions/v1/notify`, header `x-webhook-secret` set to the same `WEBHOOK_SECRET` you put in the secrets file.
2. Result: the farm gets an email for every order, enquiry, booking and subscriber; customers who gave an email get a confirmation; new leads are posted as JSON to `CRM_WEBHOOK_URL` (a Zapier or Make "catch hook" can then push them to HubSpot, Zoho, Google Sheets and so on); subscribers are added to your Brevo list.
3. In Resend, verify your domain so `FROM_EMAIL` can be an address on it. Before that, Resend only delivers to your own account email, which is fine for testing.

**Payments (Paystack)**
1. In Paystack: **Settings > API Keys & Webhooks**. Put the **secret** key in the secrets file (start with the test key). Set the webhook URL to `https://YOUR_PROJECT_REF.supabase.co/functions/v1/paystack-webhook`.
2. How it works: a customer places an order, you confirm the price, type the total into the order in the admin, click **Create Paystack payment link**, and send the link by WhatsApp from the same screen. When the customer pays, Paystack calls the webhook, which checks the signature and the exact amount, then marks the order **paid**.
3. Test with Paystack test cards before switching to live keys.

## 5. Tracking and cookie consent
The consent banner appears on first visit and can be reopened from the footer. Nothing loads until the visitor agrees, and only the categories they allow:

| `.env` variable | Tool | Cookie category |
|---|---|---|
| `VITE_GA_ID` | Google Analytics 4 | Analytics |
| `VITE_GOOGLE_ADS_ID`, `VITE_GOOGLE_ADS_LEAD_LABEL` | Google Ads conversions | Marketing |
| `VITE_META_PIXEL_ID` | Meta (Facebook and Instagram) pixel | Marketing |
| `VITE_TIKTOK_PIXEL_ID` | TikTok pixel | Marketing |
| `VITE_PLAUSIBLE_DOMAIN` | Plausible (cookieless) | Always on |

Leads, orders, bookings and WhatsApp clicks are sent as events to the platforms the visitor allowed. In `npm run dev` trackers stay off; set `VITE_TRACK_IN_DEV=1` to test them. The Meta and TikTok snippets are written to those vendors' documented loaders but I could not test them against live accounts, so confirm events in each platform's test or debug tool (Meta Pixel Helper, TikTok Pixel Helper, GA4 DebugView) before spending on ads.

## 6. Deploy
Build command `npm run build`, publish folder `dist`, add the same variables as your `.env`. HTTPS is automatic.
**Netlify:** import the repo; `public/_redirects` and `public/_headers` are already set. **Vercel:** import the repo; `vercel.json` is already set.
Custom domain: add it in the host's Domains settings, follow the DNS steps, set `VITE_SITE_URL` (for example `https://www.patugofarms.com`) and redeploy.
If you add another external service, add its domain to the Content-Security-Policy in both `public/_headers` and `vercel.json`, or the browser will block it.

## 7. Go-live checklist
- [ ] `VITE_SITE_URL` is your real domain (the default in the code is a placeholder guess).
- [ ] Phone, email, address and hours verified in `site.js`; real photos added.
- [ ] Stats, testimonials and About content are true, or left empty.
- [ ] Privacy policy and terms reviewed by a lawyer; "last updated" dates filled in.
- [ ] Supabase set up, admin sign-in works, public sign-ups off, a test order and test booking appear in the dashboard.
- [ ] Edge functions deployed, four database webhooks created, a test order sends an email.
- [ ] Paystack test payment marks an order paid; then switch to live keys.
- [ ] Tracking IDs added and events verified in each platform's debug tool.
- [ ] `npm run lint && npm test && npm run build`, then `npm run test:e2e`.
- [ ] Submit `https://your-domain/sitemap.xml` in Google Search Console; create a Google Business Profile for the farm.
- [ ] Back up: Supabase daily backups (paid plan) or export tables from the admin regularly.

## 8. Common errors
| Problem | Fix |
|---|---|
| Styles missing | `@import "tailwindcss";` at the top of `src/index.css` and `tailwindcss()` in `vite.config.js`. |
| `Failed to resolve import "@/..."` | Keep the alias in `vite.config.js` and `jsconfig.json`; restart dev. |
| Page 404s on refresh | Use the supplied `_redirects` or `vercel.json`. |
| `/admin` says backend not configured | `.env` values missing. Restart dev after editing `.env`; on the host, add the variables and redeploy. |
| Admin says "No access" | Step 4 of section 3 not run, or the email does not match. |
| "Create payment link" fails | Functions not deployed, `PAYSTACK_SECRET_KEY` missing, or the order has no total. |
| Order stays "new" after payment | Paystack webhook URL not set, or the paid amount differs from the order total (check the function logs). |
| No emails arrive | Database webhooks not created, `WEBHOOK_SECRET` mismatch, or Resend domain not verified. |
| Booking says "slot full" or "closed" | Working as designed; rules live in `check_booking()` in the schema. |
| Banner blocks a test click | Playwright specs pre-answer it via `tests/fixtures.js`. |
| Tracker blocked in the browser console | Add its domain to the Content-Security-Policy (section 6). |
| Logo shows a white or black box | Use the `Logo` component; white logo on light areas, black logo on dark areas. |
