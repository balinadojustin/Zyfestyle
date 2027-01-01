import { addDays, startOfMonth, startOfWeek, ymd } from './dates'
import { sum } from './money'
import type { Row } from './types'

export type Period = 'daily' | 'weekly' | 'monthly'

/** First and last day (inclusive, YYYY-MM-DD) of the period containing `now`. */
export function periodRange(period: Period, now = new Date()): [string, string] {
  if (period === 'daily') return [ymd(now), ymd(now)]
  if (period === 'weekly') { const s = startOfWeek(now); return [ymd(s), ymd(addDays(s, 6))] }
  return [ymd(startOfMonth(now)), ymd(new Date(now.getFullYear(), now.getMonth() + 1, 0))]
}
export const inPeriod = (rows: Row[], period: Period, now = new Date()) => {
  const [a, b] = periodRange(period, now)
  return rows.filter((r) => { const d = ymd(r.spent_at); return d >= a && d <= b })
}
/** scope: 'everyone' | 'shared' | a user id */
export const inScope = (rows: Row[], scope: string) =>
  scope === 'everyone' ? rows : scope === 'shared' ? rows.filter((r) => r.is_shared) : rows.filter((r) => r.paid_by === scope)

export function budgetStatus(budget: Row, expenses: Row[], now = new Date()) {
  const spent = sum(inScope(inPeriod(expenses, budget.period, now), budget.scope), (e) => e.amount)
  const amount = Number(budget.amount)
  return { spent, amount, remaining: Math.round((amount - spent) * 100) / 100, ratio: spent / amount }
}
export function byCategory(rows: Row[]) {
  const names = [...new Set(rows.map((r) => r.category as string))]
  return names.map((name) => ({ name, value: sum(rows.filter((r) => r.category === name), (r) => r.amount) }))
    .sort((a, b) => b.value - a.value)
}
