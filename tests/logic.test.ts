import assert from 'node:assert/strict'
import { occurrences } from '../src/lib/recurrence'
import { budgetStatus, periodRange } from '../src/lib/finance'
import { sum } from '../src/lib/money'
import { averageTime } from '../src/lib/lifestyle'
import { toCsv } from '../src/lib/csv'

const ev = (recurrence: string, starts_on: string, repeat_until: string | null = null) => [{ id: '1', starts_on, recurrence, repeat_until }]
const dates = (e: any[], a: Date, b: Date) => occurrences(e, a, b).map((o) => o.date)
const jan = new Date(2027, 0, 1)
assert.deepEqual(dates(ev('weekly', '2027-01-04'), jan, new Date(2027, 0, 31)), ['2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25'])
assert.deepEqual(dates(ev('monthly', '2027-01-31'), jan, new Date(2027, 3, 30)), ['2027-01-31', '2027-03-31'])
assert.deepEqual(dates(ev('daily', '2027-01-30', '2027-02-01'), jan, new Date(2027, 1, 28)), ['2027-01-30', '2027-01-31', '2027-02-01'])
assert.deepEqual(periodRange('weekly', new Date(2027, 0, 3)), ['2026-12-28', '2027-01-03'])
assert.equal(sum([0.1, 0.2], (x) => x), 0.3)
const ex = [
  { id: 'a', amount: '300', spent_at: new Date(2027, 0, 1, 1).toISOString(), paid_by: 'me', is_shared: true },
  { id: 'b', amount: 150, spent_at: new Date(2026, 11, 31, 23).toISOString(), paid_by: 'her', is_shared: false },
]
const s = budgetStatus({ id: 'x', period: 'monthly', scope: 'everyone', amount: 250 }, ex, jan)
assert.equal(s.spent, 300); assert.equal(s.remaining, -50)
assert.equal(budgetStatus({ id: 'y', period: 'weekly', scope: 'her', amount: 500 }, ex, jan).spent, 150)
assert.equal(averageTime([new Date(2027, 0, 1, 23).toISOString(), new Date(2027, 0, 2, 1).toISOString()]), 0)
assert.ok(toCsv([{ a: '=1+1', b: -5 }]).includes(`"'=1+1","-5"`))
console.log('logic: all checks passed')
