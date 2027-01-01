/** Dashboard widgets. Write a component here and add it to WIDGETS. */
import { Link } from 'react-router-dom'
import { useData } from '../../lib/data'
import { APP } from '../../config/app'
import { budgetStatus, inPeriod } from '../../lib/finance'
import { peso, sum } from '../../lib/money'
import { addDays, fmtClock, fmtDate, ymd } from '../../lib/dates'
import { occurrences } from '../../lib/recurrence'
import { Card, Progress } from '../../components/ui'

const more = (to: string) => <Link to={to} className="text-xs font-bold text-brand">See all</Link>
const none = (t: string) => <p className="text-sm text-muted">{t}</p>

function Money() {
  const { data } = useData()
  const month = inPeriod(data.expenses, 'monthly')
  const recent = [...data.expenses].sort((a, b) => b.spent_at.localeCompare(a.spent_at)).slice(0, 3)
  const budget = data.budgets.find((b) => b.scope === 'everyone' && b.period === 'monthly')
  const s = budget && budgetStatus(budget, data.expenses)
  const alerts = data.budgets.map((b) => ({ b, ...budgetStatus(b, data.expenses) })).filter((x) => x.ratio >= APP.budgetWarnAt)
  return (
    <Card title="Money" action={more('/finance')}>
      <div className="flex justify-between text-sm"><span>Today <b className="block text-lg">{peso(sum(inPeriod(data.expenses, 'daily'), (e) => e.amount))}</b></span>
        <span className="text-right">This month <b className="block text-lg">{peso(sum(month, (e) => e.amount))}</b></span></div>
      {s && <div className="mt-2"><Progress ratio={s.ratio} tone="budget" /><p className="mt-1 text-xs text-muted">{s.remaining >= 0 ? `${peso(s.remaining)} left` : `${peso(-s.remaining)} over`} of monthly budget</p></div>}
      {alerts.length > 0 && <p className="mt-2 rounded-xl bg-warn/15 p-2 text-xs font-bold">⚠️ {alerts.length} budget{alerts.length > 1 ? 's' : ''} near or over the limit.</p>}
      <ul className="mt-3 space-y-1 text-sm">{recent.map((e) => <li key={e.id} className="flex justify-between gap-2"><span className="truncate">{e.title}</span><span>{peso(e.amount)}</span></li>)}</ul>
      {!recent.length && none('No expenses yet.')}
    </Card>
  )
}
function Upcoming() {
  const { data, nameOf } = useData()
  const next = occurrences(data.events, new Date(), addDays(new Date(), 30)).slice(0, 4)
  return (
    <Card title="Upcoming" action={more('/schedule')}>
      {next.map((o) => <p key={o.id + o.date} className="text-sm"><b>{fmtDate(o.date)} {fmtClock(o.start_time)}</b> · {o.title} <span className="text-muted">({nameOf(o.assignee)})</span></p>)}
      {!next.length && none('Nothing planned in the next 30 days.')}
    </Card>
  )
}
function Deadlines() {
  const { data, nameOf } = useData()
  const open = data.tasks.filter((t) => t.status !== 'Completed')
  const next = [...open].sort((a, b) => (a.due_at ?? '9').localeCompare(b.due_at ?? '9')).slice(0, 4)
  return (
    <Card title={`Pending tasks (${open.length})`} action={more('/academics')}>
      {next.map((t) => <p key={t.id} className="text-sm"><b className={t.due_at && new Date(t.due_at) < new Date() ? 'text-danger' : ''}>{t.due_at ? fmtDate(t.due_at) : 'No date'}</b> · {t.title} <span className="text-muted">({nameOf(t.assignee)})</span></p>)}
      {!next.length && none('All caught up.')}
    </Card>
  )
}
function Lifestyle() {
  const { data, people } = useData()
  const today = data.logs.filter((l) => ymd(l.happened_at) === ymd())
  return (
    <Card title="Lifestyle today" action={more('/lifestyle')}>
      {people.map((p) => {
        const mine = today.filter((l) => !l.person_id || l.person_id === p.id)
        const count = (k: string) => mine.filter((l) => l.kind === k).length
        return <p key={p.id} className="text-sm">{p.emoji} <b>{p.display_name}</b>: {count('meal')} meals · {count('drink')} drinks · {(sum(mine, (l) => l.minutes) / 60).toFixed(1)} h logged</p>
      })}
    </Card>
  )
}
export const WIDGETS = [Money, Upcoming, Deadlines, Lifestyle]
