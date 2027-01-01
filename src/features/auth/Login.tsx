import { useState, type FormEvent } from 'react'
import { supabase } from '../../lib/supabase'
import { Clover } from '../../components/Clover'
import { APP } from '../../config/app'

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) { setError(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message); setBusy(false) }
  }
  return (
    <div className="grid min-h-dvh place-items-center p-4">
      <form onSubmit={submit} className="card fade-in w-full max-w-sm space-y-3 text-center">
        <Clover size={64} className="mx-auto" />
        <h1 className="text-3xl">{APP.name}</h1>
        <p className="text-sm text-muted">{APP.tagline}</p>
        <input className="input" type="email" placeholder="Email" aria-label="Email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input" type="password" placeholder="Password" aria-label="Password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="text-sm font-bold text-danger">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="text-xs text-muted">Private. Just the two of us.</p>
      </form>
    </div>
  )
}
export const SetupNeeded = () => (
  <div className="grid min-h-dvh place-items-center p-4"><div className="card max-w-md text-center">
    <Clover size={56} className="mx-auto" /><h1 className="my-2 text-2xl">Almost there</h1>
    <p className="text-sm">Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env.local</code> (or your GitHub repository variables), then restart or redeploy. See README.md.</p>
  </div></div>
)
