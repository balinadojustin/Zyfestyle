import { addDays, startOfWeek, ymd } from './dates'
import type { Row } from './types'

const minutes = (iso: string) => { const d = new Date(iso); return d.getHours() * 60 + d.getMinutes() }
/** Average clock time in minutes after midnight, or null. Circular, so 11 PM and 1 AM average to midnight. */
export function averageTime(isos: string[]) {
  if (!isos.length) return null
  let x = 0, y = 0
  for (const i of isos) { const a = (minutes(i) / 1440) * 2 * Math.PI; x += Math.cos(a); y += Math.sin(a) }
  if (Math.hypot(x, y) < 1e-6) return null
  return Math.round(((Math.atan2(y, x) / (2 * Math.PI)) * 1440 + 1440) % 1440) % 1440
}
export function commonHour(isos: string[]) {
  const n: Record<number, number> = {}
  for (const i of isos) { const h = new Date(i).getHours(); n[h] = (n[h] ?? 0) + 1 }
  const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0]
  return top ? Number(top[0]) : null
}
export function weekDays(rows: Row[], field: string, now = new Date()) {
  const start = startOfWeek(now)
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(start, i), key = ymd(day)
    return { name: day.toLocaleDateString('en-PH', { weekday: 'short' }), rows: rows.filter((r) => ymd(r[field]) === key) }
  })
}
