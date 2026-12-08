/**
 * Analytics and ad pixels. Nothing loads until the visitor consents, and only the categories they allow:
 *   analytics -> Google Analytics 4
 *   marketing -> Google Ads, Meta Pixel, TikTok Pixel
 * Plausible is cookieless and loads without consent when VITE_PLAUSIBLE_DOMAIN is set.
 * IDs come from .env, so unused trackers are never loaded.
 */
import { getConsent } from '@/lib/consent'

const env = import.meta.env
export const ids = {
  ga: env.VITE_GA_ID, ads: env.VITE_GOOGLE_ADS_ID, adsLeadLabel: env.VITE_GOOGLE_ADS_LEAD_LABEL,
  meta: env.VITE_META_PIXEL_ID, tiktok: env.VITE_TIKTOK_PIXEL_ID, plausible: env.VITE_PLAUSIBLE_DOMAIN,
}
export const trackingConfigured = Boolean(ids.ga || ids.ads || ids.meta || ids.tiktok)

const loaded = new Set()
function addScript(src, attrs = {}) {
  if (loaded.has(src)) return
  loaded.add(src)
  const s = Object.assign(document.createElement('script'), { src, async: true })
  Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v))
  document.head.appendChild(s)
}

function ensureGtag(firstId) {
  if (!window.gtag) {
    window.dataLayer = window.dataLayer || []
    window.gtag = function () { window.dataLayer.push(arguments) }
    window.gtag('js', new Date())
    addScript(`https://www.googletagmanager.com/gtag/js?id=${firstId}`)
  }
}
function loadGA() { ensureGtag(ids.ga); window[`ga-disable-${ids.ga}`] = false; window.gtag('config', ids.ga, { send_page_view: false }) }
function loadAds() { ensureGtag(ids.ads); window.gtag('config', ids.ads) }
function loadMeta() {
  if (!window.fbq) {
    const n = (window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) })
    if (!window._fbq) window._fbq = n
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = []
    addScript('https://connect.facebook.net/en_US/fbevents.js')
    window.fbq('init', ids.meta)
  }
  window.fbq('consent', 'grant')
}
function loadTikTok() {
  if (window.ttq?._loadedId) return
  const t = (window.ttq = window.ttq || [])
  window.TiktokAnalyticsObject = 'ttq'
  t.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie']
  t.setAndDefer = (o, m) => { o[m] = function () { o.push([m].concat([].slice.call(arguments, 0))) } }
  t.methods.forEach((m) => t.setAndDefer(t, m))
  t._i = { [ids.tiktok]: [] }; t._i[ids.tiktok]._u = 'https://analytics.tiktok.com/'; t._t = { [ids.tiktok]: +new Date() }; t._o = {}
  t._loadedId = ids.tiktok
  addScript(`https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${ids.tiktok}&lib=ttq`)
  t.page()
}

export function initPlausible() {
  if (!ids.plausible || env.DEV) return
  addScript('https://plausible.io/js/script.js', { defer: '', 'data-domain': ids.plausible })
}

/** Call whenever consent changes. Withdrawing consent stops events at once; scripts fully clear on the next page load. */
export function applyConsent(c) {
  if (env.DEV && !env.VITE_TRACK_IN_DEV) return
  if (c?.analytics && ids.ga) loadGA()
  else if (ids.ga) window[`ga-disable-${ids.ga}`] = true
  if (c?.marketing) {
    if (ids.ads) loadAds()
    if (ids.meta) loadMeta()
    if (ids.tiktok) loadTikTok()
  } else if (window.fbq) window.fbq('consent', 'revoke')
}

export function trackPage(path) {
  const c = getConsent()
  if (c?.analytics && ids.ga && window.gtag) window.gtag('event', 'page_view', { page_path: path })
  if (c?.marketing) { window.fbq?.('track', 'PageView'); window.ttq?.page?.() }
}

const map = {
  lead: { ga: 'generate_lead', meta: 'Lead', tiktok: 'SubmitForm' },
  order: { ga: 'begin_checkout', meta: 'InitiateCheckout', tiktok: 'PlaceAnOrder' },
  booking: { ga: 'generate_lead', meta: 'Schedule', tiktok: 'Schedule' },
  whatsapp: { ga: 'contact', meta: 'Contact', tiktok: 'Contact' },
}
/** trackEvent('lead' | 'order' | 'booking' | 'whatsapp'). Sent only to platforms the visitor allowed. */
export function trackEvent(name, params = {}) {
  const c = getConsent(); const e = map[name]
  if (!c || !e) return
  if (c.analytics && ids.ga && window.gtag) window.gtag('event', e.ga, params)
  if (c.marketing) {
    if (ids.ads && ids.adsLeadLabel && window.gtag && name !== 'whatsapp') window.gtag('event', 'conversion', { send_to: `${ids.ads}/${ids.adsLeadLabel}` })
    window.fbq?.('track', e.meta, params)
    window.ttq?.track?.(e.tiktok, params)
  }
}
