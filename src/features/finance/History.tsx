import { useState } from 'react'
import { useData } from '../../lib/data'
import { Card, Empty } from '../../components/ui'
import { peso, sum } from '../../lib/money'
import { byCategory } from '../../lib/finance'
import { fmtTime, ymd } from '../../lib/dates'
import { download, toCsv } from '../../lib/csv'

export function History() {
  const { data, people, nameOf } = useData()
  const years = [...new Set([String(new Date().getFullYear()), ...data.expenses.map((e) => ymd(e.spent_at).slice(0, 4))])].sort().reverse()
  const [year, setYear] = useState(years[0])
  const rows = data.expenses.filter((e) => ymd(e.spent_at).startsWith(year)).sort((a, b) => a.spent_at.localeCompare(b.spent_at))
  const months = [...new Set(rows.map((e) => ymd(e.spent_at).slice(0, 7)))].reverse()
  const total = (r: typeof rows) => peso(sum(r, (e) => e.amount))
  const exportCsv = (list: typeof rows, name: string) => download(`zyfestyle-${name}.csv`, toCsv(list.map((e) => ({
    Date: ymd(e.spent_at), Time: fmtTime(e.spent_at), Title: e.title, Amount: Number(e.amount), Category: e.category,
    'Paid by': nameOf(e.paid_by), Method: e.payment_method, Type: e.is_shared ? 'Shared' : 'Personal', Notes: e.notes ?? '' }))))
  return (
    <div className="space-y-4">
      <Card title="Yearly summary" action={<select className="input !w-auto" aria-label="Year" value={year} onChange={(e) => setYear(e.target.value)}>{years.map((y) => <option key={y}>{y}</option>)}</select>}>
        <p className="font-display text-3xl">{total(rows)}</p>
        <p className="text-sm text-muted">{people.map((p) => `${p.display_name}: ${total(rows.filter((e) => e.paid_by === p.id))}`).join(' · ')}</p>
        <ul className="my-2 text-sm">{byCategory(rows).map((c) => <li key={c.name} className="flex justify-between"><span>{c.name}</span><span>{peso(c.value)}</span></li>)}</ul>
        <button className="btn" disabled={!rows.length} onClick={() => exportCsv(rows, year)}>Export {year} (CSV, opens in Excel)</button>
      </Card>
      <Card title="Month by month">
        {months.map((m) => {
          const list = rows.filter((e) => ymd(e.spent_at).startsWith(m))
          return <div key={m} className="flex items-center justify-between gap-2 border-b border-line py-2">
            <div><b>{new Date(`${m}-02`).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })}</b><p className="text-xs text-muted">{list.length} transactions · shared {total(list.filter((e) => e.is_shared))}</p></div>
            <span className="text-right">{total(list)}<button className="block text-xs font-bold text-brand" onClick={() => exportCsv(list, m)}>CSV</button></span>
          </div>
        })}
        {!months.length && <Empty text="No transactions this year." />}
      </Card>
    </div>
  )
}
