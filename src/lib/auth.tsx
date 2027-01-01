import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from './supabase'
import { clearCache } from './cache'

const LAST = 'zy-last-user'
type State = { userId: string | null; email?: string; ready: boolean }
const Ctx = createContext<State>({ userId: null, ready: false })
export const useSession = () => useContext(Ctx)
const remembered = () => { try { return localStorage.getItem(LAST) } catch { return null } }

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, set] = useState<State>({ userId: null, ready: false })
  useEffect(() => {
    const use = (id?: string, email?: string) => {
      if (id) try { localStorage.setItem(LAST, id) } catch { /* ignore */ }
      // No live session (usually offline with an expired token): open the saved copy.
      set({ userId: id ?? remembered(), email, ready: true })
    }
    const load = () => supabase.auth.getSession().then(({ data }) => use(data.session?.user.id, data.session?.user.email))
    // Offline: don't wait for a token refresh that cannot happen.
    if (!navigator.onLine && remembered()) set({ userId: remembered(), ready: true })
    load()
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        try { localStorage.removeItem(LAST) } catch { /* ignore */ }
        clearCache()
        set({ userId: null, ready: true })
      } else if (session) use(session.user.id, session.user.email)
    })
    addEventListener('online', load)
    return () => { data.subscription.unsubscribe(); removeEventListener('online', load) }
  }, [])
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>
}
