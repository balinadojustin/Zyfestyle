import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { Pencil, Trash2, X } from 'lucide-react'
import { signedUrl } from '../lib/storage'
import { Clover } from './Clover'

export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
      <div><h1 className="text-2xl sm:text-3xl">{title}</h1>{sub && <p className="text-sm text-muted">{sub}</p>}</div>
      {action}
    </div>
  )
}
export function Card({ title, action, children, className = '' }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card fade-in ${className}`}>
      {(title || action) && <div className="mb-3 flex items-center justify-between gap-2"><h2 className="text-lg">{title}</h2>{action}</div>}
      {children}
    </section>
  )
}
export const Empty = ({ text }: { text: string }) => (
  <div className="py-6 text-center text-sm text-muted"><Clover size={28} className="mx-auto mb-2 opacity-40" />{text}</div>
)
export function Tabs({ tabs, value, onChange }: { tabs: string[]; value: string; onChange: (t: string) => void }) {
  return (
    <div className="mb-4 flex gap-1 overflow-x-auto rounded-full bg-soft p-1" role="tablist">
      {tabs.map((t) => (
        <button key={t} role="tab" aria-selected={t === value} onClick={() => onChange(t)}
          className={`flex-1 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-bold ${t === value ? 'bg-card shadow-sm' : 'text-muted'}`}>{t}</button>
      ))}
    </div>
  )
}
export function Progress({ ratio, tone }: { ratio: number; tone?: 'budget' }) {
  const color = tone === 'budget' && ratio >= 1 ? 'bg-danger' : tone === 'budget' && ratio >= 0.8 ? 'bg-warn' : 'bg-brand'
  const pct = Math.round(Math.max(0, ratio) * 100)
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-soft" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${Math.min(100, pct)}%` }} />
    </div>
  )
}
export const Stat = ({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) => (
  <div className="card !p-3 sm:!p-4"><p className="text-xs font-bold text-muted">{label}</p>
    <p className="break-words font-display text-xl">{value}</p>{sub && <p className="text-xs text-muted">{sub}</p>}</div>
)

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', esc); document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', esc); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4">
      <div role="dialog" aria-modal="true" aria-label={title} className="fade-in max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-card p-5 pb-8 sm:rounded-3xl">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-xl">{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button></div>
        {children}
      </div>
    </div>
  )
}

// ---------- toasts -------------------------------------------------
const ToastCtx = createContext<(msg: string, bad?: boolean) => void>(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [t, set] = useState<{ msg: string; bad?: boolean; id: number } | null>(null)
  const show = useCallback((msg: string, bad?: boolean) => set({ msg, bad, id: Date.now() }), [])
  useEffect(() => { if (!t) return; const h = setTimeout(() => set(null), 5000); return () => clearTimeout(h) }, [t])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {t && <div role="status" className={`fade-in fixed inset-x-4 top-4 z-[60] mx-auto max-w-sm rounded-2xl px-4 py-3 text-center text-sm font-bold shadow-lg ${t.bad ? 'bg-danger text-card' : 'bg-brand text-onbrand'}`}>{t.msg}</div>}
    </ToastCtx.Provider>
  )
}
/** Runs an async action and shows any error to the user. */
export function useAction() {
  const toast = useToast()
  return useCallback(async (fn: () => Promise<unknown>, done?: string) => {
    try { await fn(); if (done) toast(done); return true } catch (e: any) { toast(e.message || 'Something went wrong.', true); return false }
  }, [toast])
}
export function RowActions({ onEdit, onDelete, label }: { onEdit?: () => void; onDelete?: () => Promise<unknown>; label: string }) {
  const run = useAction()
  return (
    <div className="flex shrink-0">
      {onEdit && <button className="icon-btn" onClick={onEdit} aria-label={`Edit ${label}`}><Pencil size={16} /></button>}
      {onDelete && <button className="icon-btn" aria-label={`Delete ${label}`}
        onClick={() => { if (confirm(`Delete "${label}"? This cannot be undone.`)) run(onDelete, 'Deleted') }}><Trash2 size={16} /></button>}
    </div>
  )
}
export function Photo({ path, alt, className = 'max-h-72 w-full rounded-2xl object-cover' }: { path?: string | null; alt: string; className?: string }) {
  const [url, set] = useState('')
  const [bad, setBad] = useState(false)
  useEffect(() => { let on = true; setBad(false); set(''); if (path) signedUrl(path).then((u) => on && set(u)).catch(() => on && setBad(true)); return () => { on = false } }, [path])
  if (!path) return null
  if (bad) return <p className="text-xs text-muted">Photo unavailable.</p>
  if (!url) return <div className="h-24 animate-pulse rounded-2xl bg-soft" />
  return <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={alt} loading="lazy" className={className} /></a>
}
