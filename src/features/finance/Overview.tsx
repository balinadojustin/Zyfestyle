import { Bar, BarChart, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useData } from '../../lib/data'
import { Card, Empty, Stat } from '../../components/ui'
import { peso, sum } from '../../lib/money'
import { budgetStatus, byCategory, inPeriod } from '../../lib/finance'
import { addDays, fmtDate, ymd } from '../../lib/dates'
import { CHART_COLORS } from '../../config/categories'

const tip = { formatter: (v: any) => peso(Number(v)), contentStyle: { background: 'rgb(var(--card))', border: '1px solid rgb(var(--line))', borderRadius: 12 } }
const axis = { tick: { fill: 'rgb(var(--muted))', fontSize: 11 }, axisLine: false, tickLine: false } as const
const short = (v: number) => (v >= 1000 ? `${v / 1000}k` : String(v))
const Chart = ({ children }: { children: any }) => <div className="h-56 w-full"><ResponsiveContainer>{children}</ResponsiveContainer></div>

export function Overview() {
  const { data, people } = useData()
  const all = data.expenses
  const month = inPeriod(all, 'monthly')
  const total = (rows: typeof all) => sum(rows, (e) => e.amount)
  const cats = byCategory(month)
  const budget = data.budgets.find((b) => b.scope === 'everyone' && b.period === 'monthly')
  const now = new Date()
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
    return { name: d.toLocaleDateString('en-PH', { month: 'short' }), total: total(inPeriod(all, 'monthly', d)) }
  })
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = ymd(addDays(now, i - 13))
    return { name: fmtDate(d), total: total(all.filter((e) => ymd(e.spent_at) === d)) }
  })
  const who = people.map((p) => {
    const mine = month.filter((e) => e.paid_by === p.id)
    return { name: p.display_name, Personal: total(mine.filter((e) => !e.is_shared)), Shared: total(mine.filter((e) => e.is_shared)) }
  })
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Stat label="Today" value={peso(total(inPeriod(all, 'daily')))} />
        <Stat label="This week" value={peso(total(inPeriod(all, 'weekly')))} />
        <Stat label="This month (combined)" value={peso(total(month))} />
        {people.map((p) => <Stat key={p.id} label={`${p.display_name} paid`} value={peso(total(month.filter((e) => e.paid_by === p.id)))} sub="this month" />)}
        <Stat label="Shared" value={peso(total(month.filter((e) => e.is_shared)))} sub="this month" />
        <Stat label="Personal" value={peso(total(month.filter((e) => !e.is_shared)))} sub="this month" />
        <Stat label="Remaining budget" value={budget ? peso(budgetStatus(budget, all).remaining) : '—'} sub={budget ? 'monthly, everyone' : 'Set one in Budgets'} />
        <Stat label="Top category" value={cats[0]?.name ?? '—'} sub={cats[0] && peso(cats[0].value)} />
      </div>
      {!all.length ? <Card><Empty text="Add an expense to see your charts." /></Card> :
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Monthly expenses"><Chart><BarChart data={months}><XAxis dataKey="name" {...axis} /><YAxis width={36} tickFormatter={short} {...axis} /><Tooltip {...tip} /><Bar dataKey="total" name="Spent" fill={CHART_COLORS[0]} radius={[8, 8, 0, 0]} /></BarChart></Chart></Card>
          <Card title="Categories this month">{cats.length ? <>
            <Chart><PieChart><Pie data={cats} dataKey="value" nameKey="name" innerRadius={45} outerRadius={85}>{cats.map((c, i) => <Cell key={c.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}</Pie><Tooltip {...tip} /></PieChart></Chart>
            <ul className="grid grid-cols-2 gap-x-3 text-xs">{cats.map((c, i) => <li key={c.name} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />{c.name}: {peso(c.value)}</li>)}</ul>
          </> : <Empty text="Nothing this month yet." />}</Card>
          <Card title="Who paid this month"><Chart><BarChart data={who}><XAxis dataKey="name" {...axis} /><YAxis width={36} tickFormatter={short} {...axis} /><Tooltip {...tip} /><Bar dataKey="Personal" stackId="a" fill={CHART_COLORS[0]} /><Bar dataKey="Shared" stackId="a" fill={CHART_COLORS[1]} radius={[8, 8, 0, 0]} /></BarChart></Chart><p className="text-xs text-muted">Green is personal, pink is shared.</p></Card>
          <Card title="Last 14 days"><Chart><LineChart data={days}><XAxis dataKey="name" {...axis} /><YAxis width={36} tickFormatter={short} {...axis} /><Tooltip {...tip} /><Line dataKey="total" name="Spent" stroke={CHART_COLORS[0]} strokeWidth={3} dot={false} /></LineChart></Chart></Card>
        </div>}
    </div>
  )
}
