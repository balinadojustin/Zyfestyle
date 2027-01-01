import { useState } from 'react'
import { useData } from '../../lib/data'
import { Card, Empty, Photo, RowActions } from '../../components/ui'
import { FormModal, type Field } from '../../components/FormModal'
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../../config/categories'
import { peso, sum } from '../../lib/money'
import { fmtDate, fmtDateTime, ymd } from '../../lib/dates'
import { periodRange } from '../../lib/finance'
import type { Row } from '../../lib/types'

export const EXPENSE_FIELDS: Field[] = [
  { name: 'title', label: 'Title', required: true },
  { name: 'amount', label: 'Amount ₱', type: 'number', required: true, min: 0.01 },
  { name: 'category', label: 'Category', type: 'select', options: EXPENSE_CATEGORIES },
  { name: 'paid_by', label: 'Paid by', type: 'person' },
  { name: 'payment_method', label: 'Payment method', type: 'select', options: PAYMENT_METHODS },
  { name: 'spent_at', label: 'Date and time', type: 'datetime', required: true },
  { name: 'is_shared', label: 'Shared expense (for both of us)', type: 'checkbox' },
  { name: 'notes', label: 'Notes', type: 'textarea' },
  { name: 'receipt_path', label: 'Receipt or photo', type: 'photo' },
]
export const validateExpense = (v: Record<string, any>) => (v.amount > 0 ? undefined : 'Amount must be more than zero.')

export function Expenses() {
  const { data, people, nameOf, remove } = useData()
  const [f, setF] = useState({ q: '', who: '', cat: '', from: '', to: '' })
  const [editing, setEditing] = useState<Row | null>(null)
  const [limit, setLimit] = useState(50)
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value })
  const preset = (p: 'daily' | 'weekly' | 'monthly') => { const [from, to] = periodRange(p); setF({ ...f, from, to }) }
  const q = f.q.toLowerCase()
  const rows = data.expenses.filter((e) =>
    (!f.who || e.paid_by === f.who) && (!f.cat || e.category === f.cat) &&
    (!f.from || ymd(e.spent_at) >= f.from) && (!f.to || ymd(e.spent_at) <= f.to) &&
    (!q || `${e.title} ${e.notes ?? ''} ${e.category} ${e.payment_method}`.toLowerCase().includes(q)))
    .sort((a, b) => b.spent_at.localeCompare(a.spent_at))
  return (
    <div className="space-y-4">
      <Card>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <input className="input col-span-2 sm:col-span-1" placeholder="Search" aria-label="Search transactions" value={f.q} onChange={set('q')} />
          <select className="input" aria-label="Filter by person" value={f.who} onChange={set('who')}><option value="">Everyone</option>{people.map((p) => <option key={p.id} value={p.id}>{p.display_name}</option>)}</select>
          <select className="input" aria-label="Filter by category" value={f.cat} onChange={set('cat')}><option value="">All categories</option>{EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          <label className="text-xs text-muted">From<input type="date" className="input" value={f.from} onChange={set('from')} /></label>
          <label className="text-xs text-muted">To<input type="date" className="input" value={f.to} onChange={set('to')} /></label>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button className="btn btn-soft" onClick={() => preset('daily')}>Today</button>
          <button className="btn btn-soft" onClick={() => preset('weekly')}>This week</button>
          <button className="btn btn-soft" onClick={() => preset('monthly')}>This month</button>
          <button className="btn btn-soft" onClick={() => setF({ q: '', who: '', cat: '', from: '', to: '' })}>Clear</button>
        </div>
      </Card>
      <Card title={`${rows.length} transaction${rows.length === 1 ? '' : 's'}`} action={<b>{peso(sum(rows, (r) => r.amount))}</b>}>
        {rows.slice(0, limit).map((e, i) => (
          <div key={e.id}>
            {(i === 0 || ymd(rows[i - 1].spent_at) !== ymd(e.spent_at)) && <p className="mt-2 flex justify-between text-xs font-bold text-muted"><span>{fmtDate(e.spent_at, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span><span>{peso(sum(rows.filter((r) => ymd(r.spent_at) === ymd(e.spent_at)), (r) => r.amount))}</span></p>}
            <div className="flex items-center gap-2 border-b border-line py-2">
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{e.title}</p>
                <p className="text-xs text-muted">{e.category} · {nameOf(e.paid_by)} · {e.payment_method} · {e.is_shared ? 'Shared' : 'Personal'} · {fmtDateTime(e.spent_at)}</p>
                {e.notes && <p className="break-words text-xs">{e.notes}</p>}
                {e.receipt_path && <Photo path={e.receipt_path} alt={`Receipt for ${e.title}`} className="mt-1 h-16 w-16 rounded-xl object-cover" />}
              </div>
              <b className="whitespace-nowrap text-sm">{peso(e.amount)}</b>
              <RowActions label={e.title} onEdit={() => setEditing(e)} onDelete={() => remove('expenses', e)} />
            </div>
          </div>
        ))}
        {!rows.length && <Empty text="No expenses match." />}
        {rows.length > limit && <button className="btn btn-soft mt-2 w-full" onClick={() => setLimit(limit + 50)}>Show more</button>}
      </Card>
      {editing && <FormModal title="Edit expense" table="expenses" row={editing} fields={EXPENSE_FIELDS} validate={validateExpense} onClose={() => setEditing(null)} />}
    </div>
  )
}
