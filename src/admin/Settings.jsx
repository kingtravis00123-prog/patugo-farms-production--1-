import { useState } from 'react'
import { getSupabase } from '@/lib/supabase'
import { Card, Btn, PageTitle } from './ui'

export default function Settings({ email }) {
  const [msg, setMsg] = useState({ ok: false, text: '' })
  const change = async (e) => {
    e.preventDefault()
    const form = e.target
    const { pw, pw2 } = Object.fromEntries(new FormData(form))
    if (pw.length < 10) return setMsg({ ok: false, text: 'Use at least 10 characters.' })
    if (pw !== pw2) return setMsg({ ok: false, text: 'The two passwords do not match.' })
    const sb = await getSupabase()
    const { error } = await sb.auth.updateUser({ password: pw })
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: 'Password updated.' })
    if (!error) form.reset()
  }
  return (
    <div className="max-w-xl space-y-6">
      <PageTitle title="Settings" />
      <Card><h2 className="text-xl font-bold text-pond">Your account</h2><p className="mt-2">Signed in as <b>{email}</b></p></Card>
      <Card>
        <form onSubmit={change} className="space-y-4" aria-label="Change password">
          <h2 className="text-xl font-bold text-pond">Change password</h2>
          <label className="block font-semibold">New password<input name="pw" type="password" autoComplete="new-password" required className="mt-1 min-h-11 w-full rounded-xl border-2 border-pond/15 px-3" /></label>
          <label className="block font-semibold">Repeat new password<input name="pw2" type="password" autoComplete="new-password" required className="mt-1 min-h-11 w-full rounded-xl border-2 border-pond/15 px-3" /></label>
          {msg.text && <p role="status" className={`font-semibold ${msg.ok ? 'text-emerald-800' : 'text-red-700'}`}>{msg.text}</p>}
          <Btn variant="green" type="submit">Update password</Btn>
        </form>
      </Card>
      <Card><h2 className="text-xl font-bold text-pond">Adding another admin</h2><p className="mt-2 text-ink/80">Create the user in Supabase (Authentication, Users), then run <code className="rounded bg-mist px-1">insert into admins (user_id) select id from auth.users where email = 'their-email';</code></p></Card>
    </div>
  )
}
