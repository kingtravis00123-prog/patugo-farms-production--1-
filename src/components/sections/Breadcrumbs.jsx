import { Link } from 'react-router-dom'
import { useJsonLd, SITE } from '@/lib/seo'

/** Visible breadcrumb trail plus BreadcrumbList structured data. */
export default function Breadcrumbs({ title, path }) {
  useJsonLd('breadcrumbs', {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: title, item: `${SITE}${path}` }],
  })
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/75">
      <ol className="flex gap-2"><li><Link to="/" className="underline hover:text-white">Home</Link></li><li aria-hidden="true">/</li><li aria-current="page">{title}</li></ol>
    </nav>
  )
}
