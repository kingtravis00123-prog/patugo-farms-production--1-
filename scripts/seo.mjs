// Runs before every build: writes public/sitemap.xml and public/robots.txt for your domain.
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
const env = { ...(existsSync('.env') ? Object.fromEntries(readFileSync('.env', 'utf8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => [l.split('=')[0].trim(), l.slice(l.indexOf('=') + 1).trim()])) : {}), ...process.env }
const site = (env.VITE_SITE_URL || 'https://www.patugofarms.com').replace(/\/$/, '')
const pages = ['/', '/about', '/products', '/farm', '/quality', '/gallery', '/contact', '/order', '/book', '/privacy', '/terms']
const today = new Date().toISOString().slice(0, 10)
writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${site}${p}</loc><lastmod>${today}</lastmod><priority>${p === '/' ? '1.0' : '0.7'}</priority></url>`).join('\n')}\n</urlset>\n`)
writeFileSync('public/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${site}/sitemap.xml\n`)
console.log(`SEO files written for ${site}`)
