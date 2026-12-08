import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useConsent } from '@/lib/consent'
import { applyConsent, trackPage } from '@/lib/tracking'

/** Loads trackers only for categories the visitor allowed, and reports page views on route changes. */
export default function TrackingManager() {
  const consent = useConsent()
  const { pathname } = useLocation()
  useEffect(() => { applyConsent(consent) }, [consent])
  useEffect(() => { trackPage(pathname) }, [pathname])
  return null
}
