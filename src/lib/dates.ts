import { APP } from '../config/app'

const pad = (n: number) => String(n).padStart(2, '0')
/** Local calendar date as YYYY-MM-DD. Never use toISOString() for this: it shifts the day in Manila. */
export const ymd = (d: Date | string = new Date()) => {
  const x = new Date(d)
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`
}
export const parseYmd = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
/** Value for <input type="datetime-local"> */
export const toLocalInput = (d: Date | string = new Date()) => { const x = new Date(d); return `${ymd(x)}T${pad(x.getHours())}:${pad(x.getMinutes())}` }
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
/** Weeks start on Monday. */
export const startOfWeek = (d: Date = new Date()) => addDays(d, -((d.getDay() + 6) % 7))
export const startOfMonth = (d: Date = new Date()) => new Date(d.getFullYear(), d.getMonth(), 1)
export const fmtDate = (d: Date | string, opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }) =>
  (typeof d === 'string' && d.length === 10 ? parseYmd(d) : new Date(d)).toLocaleDateString(APP.locale, opts)
export const fmtTime = (d: Date | string) => new Date(d).toLocaleTimeString(APP.locale, { hour: 'numeric', minute: '2-digit' })
export const fmtDateTime = (d: Date | string) => `${fmtDate(d)}, ${fmtTime(d)}`
/** "14:30:00" -> "2:30 PM" */
export const fmtClock = (t?: string | null) => (t ? fmtTime(`2000-01-01T${t.slice(0, 5)}`) : '')
export const minutesToClock = (m: number) => { const r = Math.round(m) % 1440; return fmtClock(`${pad(Math.floor(r / 60))}:${pad(r % 60)}`) }
