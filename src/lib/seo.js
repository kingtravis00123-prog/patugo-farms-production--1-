import { useEffect } from 'react'

export const SITE = (import.meta.env.VITE_SITE_URL || 'https://www.patugofarms.com').replace(/\/$/, '')
const IMAGE = `${SITE}/logos/patugo-white.jpg`

const upsert = (selector, make, attr, value) => {
  let el = document.head.querySelector(selector)
  if (!el) { el = make(); document.head.appendChild(el) }
  el.setAttribute(attr, value)
}
const metaName = (name) => () => Object.assign(document.createElement('meta'), { name })
const metaProp = (p) => () => { const m = document.createElement('meta'); m.setAttribute('property', p); return m }

/** Sets title, description, canonical, robots, Open Graph and Twitter/X Card tags for the current page. */
export function useSeo({ title, description, path = '', noindex = false }) {
  useEffect(() => {
    const full = title ? `${title} | Patugo Farms Ltd` : 'Patugo Farms Ltd | Fresh Catfish, Fingerlings and Smoked Fish in Port Harcourt'
    const url = `${SITE}${path}`
    document.title = full
    if (description) {
      upsert('meta[name="description"]', metaName('description'), 'content', description)
      upsert('meta[property="og:description"]', metaProp('og:description'), 'content', description)
      upsert('meta[name="twitter:description"]', metaName('twitter:description'), 'content', description)
    }
    upsert('meta[property="og:title"]', metaProp('og:title'), 'content', full)
    upsert('meta[property="og:url"]', metaProp('og:url'), 'content', url)
    upsert('meta[property="og:image"]', metaProp('og:image'), 'content', IMAGE)
    upsert('meta[property="og:locale"]', metaProp('og:locale'), 'content', 'en_NG')
    upsert('meta[name="twitter:card"]', metaName('twitter:card'), 'content', 'summary')
    upsert('meta[name="twitter:title"]', metaName('twitter:title'), 'content', full)
    upsert('meta[name="twitter:image"]', metaName('twitter:image'), 'content', IMAGE)
    upsert('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', url)
    upsert('meta[name="robots"]', metaName('robots'), 'content', noindex ? 'noindex, nofollow' : 'index, follow')
  }, [title, description, path, noindex])
}

/** Injects a JSON-LD structured data block into <head> while the component is mounted. */
export function useJsonLd(id, data) {
  const json = data ? JSON.stringify(data) : ''
  useEffect(() => {
    if (!json) return
    const el = Object.assign(document.createElement('script'), { id: `ld-${id}`, type: 'application/ld+json', textContent: json })
    document.head.appendChild(el)
    return () => el.remove()
  }, [id, json])
}
