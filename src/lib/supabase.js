const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const hasBackend = Boolean(url && key)

let client
/** Loads the Supabase client on demand, so visitors without a backend never download it. */
export async function getSupabase() {
  if (!hasBackend) return null
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js')
    client = createClient(url, key)
  }
  return client
}
