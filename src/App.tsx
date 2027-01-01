import { Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useSession } from './lib/auth'
import { configured, supabase } from './lib/supabase'
import { DataProvider, useData } from './lib/data'
import { Loading } from './components/Clover'
import { Layout } from './components/Layout'
import { Login, SetupNeeded } from './features/auth/Login'
import { PAGES } from './pages'

function Private() {
  const { loading, error, online, me, reload } = useData()
  if (loading) return <Loading />
  if (!me) return (
    <div className="card mx-auto mt-16 max-w-sm text-center">
      <p className="mb-3">{error || 'This account is not one of the two Zyfestyle members.'}</p>
      <div className="flex justify-center gap-2"><button className="btn" onClick={reload}>Try again</button>
        <button className="btn btn-soft" onClick={() => supabase.auth.signOut()}>Sign out</button></div>
    </div>)
  return (
    <Layout>
      {!online && <p className="mb-3 rounded-2xl bg-warn/15 p-3 text-sm font-bold">You're offline. You can look around; changes need internet.</p>}
      {online && error && <p className="mb-3 rounded-2xl bg-danger/15 p-3 text-sm">Sync problem: {error} <button className="underline" onClick={reload}>Retry</button></p>}
      <Suspense fallback={<Loading />}><Routes>
        {PAGES.map((p) => <Route key={p.path} path={p.path} element={<p.component />} />)}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes></Suspense>
    </Layout>
  )
}

export default function App() {
  const { userId, ready } = useSession()
  if (!configured) return <SetupNeeded />
  if (!ready) return <Loading />
  if (!userId) return <Login />
  return <DataProvider userId={userId} key={userId}><Private /></DataProvider>
}
