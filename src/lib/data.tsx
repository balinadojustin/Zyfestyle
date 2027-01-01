/** The only file that reads or writes tables. Loads everything once, then stays in sync. */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { supabase } from './supabase'
import { removePhoto } from './storage'
import { readCache, writeCache } from './cache'
import type { Row, TableName } from './types'

// Parents before children: restore relies on this order.
export const TABLES: TableName[] = ['profiles','posts','post_reactions','expenses','budgets','savings_goals',
  'savings_contributions','logs','events','tasks','memories','notes']
const OFFLINE = 'You are offline. Connect to the internet to save changes.'
const PAGE = 1000
const PHOTO_FIELDS = ['photo_path', 'receipt_path']

async function fetchAll(table: TableName) {
  const rows: Row[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase.from(table).select('*').order('id').range(from, from + PAGE - 1)
    if (error) throw error
    rows.push(...(data as Row[]))
    if (data.length < PAGE) return rows
  }
}
function friendly(e: { message: string; code?: string }) {
  if (e.code === '23505') return new Error('That already exists.')
  if (e.code === '42501') return new Error('You are not allowed to change that.')
  if (e.code === '23514') return new Error('Some values are not valid. Please check the form.')
  return new Error(e.message)
}

type Store = Record<TableName, Row[]>
const empty = () => Object.fromEntries(TABLES.map((t) => [t, []])) as unknown as Store

function useStore(userId: string) {
  const [data, setData] = useState<Store>(empty)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const seq = useRef<Record<string, number>>({})
  const synced = useRef(false)
  const [online, setOnline] = useState(navigator.onLine)

  // Show the last saved copy straight away, and keep it up to date for offline use.
  useEffect(() => {
    readCache<Store>(userId).then((c) => { if (c && !synced.current) { setData({ ...empty(), ...c }); setLoading(false) } })
  }, [userId])
  useEffect(() => { if (synced.current) writeCache(userId, data) }, [data, userId])
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    addEventListener('online', update); addEventListener('offline', update)
    return () => { removeEventListener('online', update); removeEventListener('offline', update) }
  }, [])

  const refresh = useCallback(async (table: TableName) => {
    const n = (seq.current[table] = (seq.current[table] ?? 0) + 1)
    const rows = await fetchAll(table)
    if (seq.current[table] === n) setData((d) => ({ ...d, [table]: rows })) // ignore stale replies
  }, [])
  const reload = useCallback(async () => {
    try { await Promise.all(TABLES.map(refresh)); synced.current = true; setData((d) => ({ ...d })); setError('') }
    catch (e: any) { setError(e.message || 'Could not reach the database.') }
    finally { setLoading(false) }
  }, [refresh])

  useEffect(() => {
    reload()
    const timers: Record<string, number> = {}
    const channel = supabase.channel('zy-sync')
    for (const t of TABLES) channel.on('postgres_changes', { event: '*', schema: 'public', table: t }, () => {
      clearTimeout(timers[t]); timers[t] = window.setTimeout(() => refresh(t).catch(() => {}), 250)
    })
    channel.subscribe()
    // Catch up after the phone was asleep or offline.
    const wake = () => { if (document.visibilityState === 'visible') reload() }
    document.addEventListener('visibilitychange', wake)
    window.addEventListener('online', reload)
    return () => {
      supabase.removeChannel(channel); Object.values(timers).forEach(clearTimeout)
      document.removeEventListener('visibilitychange', wake); window.removeEventListener('online', reload)
    }
  }, [reload, refresh])

  const save = useCallback(async (table: TableName, values: Record<string, unknown>, id?: string) => {
    if (!navigator.onLine) throw new Error(OFFLINE)
    const old = id ? data[table].find((r) => r.id === id) : undefined
    const q = id ? supabase.from(table).update(values).eq('id', id) : supabase.from(table).insert(values)
    const { data: out, error } = await q.select()
    if (error) throw friendly(error)
    if (!out?.length) throw new Error('Nothing was saved. It may have been deleted, or it is not yours to edit.')
    for (const f of PHOTO_FIELDS) if (old?.[f] && f in values && values[f] !== old[f]) await removePhoto(old[f])
    await refresh(table)
    return out[0] as Row
  }, [data, refresh])

  const remove = useCallback(async (table: TableName, row: Row) => {
    if (!navigator.onLine) throw new Error(OFFLINE)
    const { data: out, error } = await supabase.from(table).delete().eq('id', row.id).select()
    if (error) throw friendly(error)
    if (!out?.length) throw new Error('Could not delete. It may already be gone.')
    for (const f of PHOTO_FIELDS) await removePhoto(row[f])
    await refresh(table)
    if (table === 'posts') await refresh('post_reactions')
    if (table === 'savings_goals') await refresh('savings_contributions')
  }, [refresh])

  return useMemo(() => {
    const people = [...data.profiles].sort((a, b) => (a.id === userId ? -1 : b.id === userId ? 1 : 0))
    return {
      data, loading, error, online, reload, save, remove, userId, people,
      me: people.find((p) => p.id === userId),
      partner: people.find((p) => p.id !== userId),
      nameOf: (id?: string | null) => (!id ? 'Both of us' : data.profiles.find((p) => p.id === id)?.display_name ?? 'Unknown'),
    }
  }, [data, loading, error, online, reload, save, remove, userId])
}

const Ctx = createContext<ReturnType<typeof useStore> | null>(null)
export const useData = () => useContext(Ctx)!
export function DataProvider({ userId, children }: { userId: string; children: ReactNode }) {
  return <Ctx.Provider value={useStore(userId)}>{children}</Ctx.Provider>
}
