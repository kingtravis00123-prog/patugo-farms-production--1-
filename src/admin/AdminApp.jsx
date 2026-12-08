import { useEffect, useState } from 'react'
import { LayoutDashboard, ShoppingBag, CalendarDays, Package, MessageSquare, Users, Settings as Cog, LogOut, ExternalLink } from 'lucide-react'
import { hasBackend, getSupabase } from '@/lib/supabase'
import { useSeo } from '@/lib/seo'
import Logo from '@/components/ui/Logo'
import { cn } from '@/lib/utils'
import Overview from './Overview'
import Orders from './Orders'
import Bookings from './Bookings'
import Products from './Products'
import Enquiries from './Enquiries'
import Customers from './Customers'
import Settings from './Settings'

const nav = [
  ['Overview', LayoutDashboard], ['Orders', ShoppingBag], ['Bookings', CalendarDays], ['Products', Package], ['Enquiries', MessageSquare], ['Customers', Users], ['Settings', Cog],
]
const field = 'mt-1 min-h-12 w-full rounded-2xl border-2 border-pond/15 bg-white px-4'

function Login({ sb }) {
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true)
    const d = Object.fromEntries(new FormData(e.target))
    const { error } = await sb.auth.signInWithPassword({ email: d.email, password: d.password })
    setBusy(false)
    if (error) setErr('Email or password is incorrect.')
  }
  return (
    <main className="grid min-h-screen place-items-center bg-pond p-5">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-8 shadow-2xl" aria-label="Admin sign in">
        <Logo className="mx-auto h-28 w-28" />
        <h1 className="text-center text-3xl font-extrabold text-pond">Admin sign in</h1>
        <label className="block font-semibold">Email<input name="email" type="email" required autoComplete="username" className={field} /></label>
        <label className="block font-semibold">Password<input name="password" type="password" required autoComplete="current-password" className={field} /></label>
        {err && <p role="alert" className="font-semibold text-red-700">{err}</p>}
        <button disabled={busy} className="min-h-12 w-full rounded-full bg-patugo font-semibold text-white disabled:opacity-60">{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  )
}

/** Counts shown as badges in the sidebar (new orders, pending bookings, new enquiries). Refreshes on every tab change. */
function useBadges(sb, tab) {
  const [b, setB] = useState({})
  useEffect(() => {
    let alive = true
    const count = async (table, col, val) => (await sb.from(table).select('id', { count: 'exact', head: true }).eq(col, val)).count || 0
    Promise.all([count('orders', 'status', 'new'), count('bookings', 'status', 'pending'), count('enquiries', 'status', 'new')])
      .then(([Orders, Bookings, Enquiries]) => { if (alive) setB({ Orders, Bookings, Enquiries }) }).catch(() => {})
    return () => { alive = false }
  }, [sb, tab])
  return b
}

function Dashboard({ sb, email }) {
  const [tab, setTab] = useState('Overview')
  const badges = useBadges(sb, tab)
  const views = { Overview: <Overview go={setTab} />, Orders: <Orders />, Bookings: <Bookings />, Products: <Products />, Enquiries: <Enquiries />, Customers: <Customers />, Settings: <Settings email={email} /> }
  return (
    <div className="min-h-screen bg-silt lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="bg-pond text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center gap-3 px-5 py-4"><Logo variant="dark" alt="" className="h-12 w-12" /><div><p className="font-display text-lg font-bold leading-none">Patugo Farms</p><p className="text-sm text-white/60">Admin</p></div></div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {nav.map(([name, Icon]) => (
            <button key={name} onClick={() => setTab(name)} aria-current={tab === name ? 'page' : undefined}
              className={cn('flex min-h-11 shrink-0 items-center gap-3 rounded-2xl px-4 font-semibold transition', tab === name ? 'bg-white text-pond' : 'text-white/80 hover:bg-white/10')}>
              <Icon className="h-5 w-5" aria-hidden="true" />{name}
              {badges[name] > 0 && <span className="ml-auto rounded-full bg-amber px-2 text-sm font-bold text-pond" aria-label={`${badges[name]} need attention`}>{badges[name]}</span>}
            </button>
          ))}
        </nav>
        <div className="hidden space-y-1 border-t border-white/10 p-3 lg:block">
          <a href="/" target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-3 rounded-2xl px-4 text-white/80 hover:bg-white/10"><ExternalLink className="h-5 w-5" />View website</a>
          <button onClick={() => sb.auth.signOut()} className="flex min-h-11 w-full items-center gap-3 rounded-2xl px-4 text-white/80 hover:bg-white/10"><LogOut className="h-5 w-5" />Sign out</button>
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-8">
        <div className="mb-4 flex justify-end gap-2 lg:hidden"><a href="/" className="rounded-full bg-white px-4 py-2 text-sm font-semibold">Website</a><button onClick={() => sb.auth.signOut()} className="rounded-full bg-pond px-4 py-2 text-sm font-semibold text-white">Sign out</button></div>
        {views[tab]}
      </main>
    </div>
  )
}

export default function AdminApp() {
  useSeo({ title: 'Admin', noindex: true, path: '/admin' })
  const [sb, setSb] = useState(null)
  const [session, setSession] = useState(null)
  const [state, setState] = useState(hasBackend ? 'loading' : 'nobackend') // loading | login | denied | ok

  useEffect(() => {
    if (!hasBackend) return
    let sub
    ;(async () => {
      const client = await getSupabase()
      setSb(client)
      const check = async (s) => {
        setSession(s)
        if (!s) return setState('login')
        const { data } = await client.from('admins').select('user_id').eq('user_id', s.user.id).maybeSingle()
        setState(data ? 'ok' : 'denied')
      }
      const { data } = await client.auth.getSession()
      await check(data.session)
      sub = client.auth.onAuthStateChange((_e, s) => { check(s) }).data.subscription
    })()
    return () => sub?.unsubscribe()
  }, [])

  if (state === 'nobackend') return <p className="p-10 text-lg">The backend is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see README).</p>
  if (state === 'loading') return <p className="p-10">Loading…</p>
  if (state === 'login') return <Login sb={sb} />
  if (state === 'denied') return (
    <main className="grid min-h-screen place-items-center bg-silt p-5"><div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm"><h1 className="text-2xl font-bold text-pond">No access</h1>
      <p className="mt-2">This account is not an administrator.</p><button onClick={() => sb.auth.signOut()} className="mt-5 min-h-12 rounded-full bg-pond px-6 font-semibold text-white">Sign out</button></div></main>
  )
  return <Dashboard sb={sb} email={session?.user?.email} />
}
