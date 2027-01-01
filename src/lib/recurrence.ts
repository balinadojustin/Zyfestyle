import { addDays, parseYmd, ymd } from './dates'
import type { Row } from './types'

export type Occurrence = Row & { date: string }

function occursOn(e: Row, day: Date, key: string) {
  if (key < e.starts_on || (e.repeat_until && key > e.repeat_until)) return false
  const s = parseYmd(e.starts_on)
  switch (e.recurrence) {
    case 'daily': return true
    case 'weekly': return day.getDay() === s.getDay()
    // A monthly event on the 31st is skipped in shorter months.
    case 'monthly': return day.getDate() === s.getDate()
    case 'yearly': return day.getDate() === s.getDate() && day.getMonth() === s.getMonth()
    default: return key === e.starts_on
  }
}
/** Expand events into dated occurrences between two days, inclusive. */
export function occurrences(events: Row[], from: Date, to: Date): Occurrence[] {
  const out: Occurrence[] = []
  for (let d = new Date(from.getFullYear(), from.getMonth(), from.getDate()); d <= to; d = addDays(d, 1)) {
    const key = ymd(d)
    for (const e of events) if (occursOn(e, d, key)) out.push({ ...e, date: key })
  }
  return out.sort((a, b) => (a.date + (a.start_time ?? '')).localeCompare(b.date + (b.start_time ?? '')))
}
