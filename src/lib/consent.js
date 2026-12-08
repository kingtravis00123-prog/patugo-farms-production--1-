import { useMemo, useSyncExternalStore } from 'react'

const KEY = 'patugo-consent-v1'
const listeners = new Set()
const read = () => { try { return localStorage.getItem(KEY) } catch { return null } }

/** Consent shape: { analytics: boolean, marketing: boolean, ts: number }. null means "not decided yet". */
export const getConsent = () => { try { return JSON.parse(read()) } catch { return null } }
export function setConsent(c) {
  try { localStorage.setItem(KEY, JSON.stringify({ analytics: !!c.analytics, marketing: !!c.marketing, ts: Date.now() })) } catch { /* storage blocked */ }
  listeners.forEach((f) => f())
}
export function useConsent() {
  const raw = useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, read, () => null)
  return useMemo(() => { try { return JSON.parse(raw) } catch { return null } }, [raw])
}
export const openCookieSettings = () => window.dispatchEvent(new Event('patugo:cookie-settings'))
