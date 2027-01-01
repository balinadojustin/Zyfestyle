import { useState } from 'react'
import { useData } from '../../lib/data'
import { Card, Empty, Progress, RowActions } from '../../components/ui'
import { FormModal, type Field } from '../../components/FormModal'
import { budgetStatus } from '../../lib/finance'
import { peso } from '../../lib/money'
import { APP } from '../../config/app'
import type { Row } from '../../lib/types'

export function Budgets() {
  const { data, people, nameOf, remove } = useData()
  const [editing, setEditing] = useState<Row | null | undefined>()
  const label = (s: string) => (s === 'everyone' ? 'Everything we spend' : s === 'shared' ? 'Shared budget' : `${nameOf(s)}'s budget`)
  const fields: Field[] = [
    { name: 'period', label: 'Period', type: 'select', options: [['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']] },
    { name: 'scope', label: 'For', type: 'select', options: [['everyone', 'Everything we spend'], ['shared', 'Shared expenses'], ...people.map((p): [string, string] => [p.id, p.display_name])] },
    { name: 'amount', label: 'Limit ₱', type: 'number', required: true },
  ]
  const order = ['daily', 'weekly', 'monthly']
  const list = [...data.budgets].sort((a, b) => order.indexOf(a.period) - order.indexOf(b.period))
  return (
    <Card title="Budgets" action={<button className="btn" onClick={() => setEditing(null)}>+ Budget</button>}>
      {list.map((b) => {
        const s = budgetStatus(b, data.expenses)
        return (
          <div key={b.id} className="mb-4">
            <div className="flex items-center justify-between gap-2"><p className="text-sm font-bold capitalize">{b.period} · <span className="normal-case">{label(b.scope)}</span></p>
              <RowActions label={`${b.period} ${label(b.scope)}`} onEdit={() => setEditing(b)} onDelete={() => remove('budgets', b)} /></div>
            <Progress ratio={s.ratio} tone="budget" />
            <p className={`mt-1 text-xs ${s.ratio >= 1 ? 'font-bold text-danger' : s.ratio >= APP.budgetWarnAt ? 'font-bold text-warn' : 'text-muted'}`}>
              {peso(s.spent)} of {peso(s.amount)} · {s.remaining < 0 ? `Over by ${peso(-s.remaining)}` : s.remaining === 0 ? 'Fully used' : `${peso(s.remaining)} left`}{s.ratio >= APP.budgetWarnAt && s.ratio < 1 && ' · Almost there'}</p>
          </div>)
      })}
      {!list.length && <Empty text="No budgets yet." />}
      {editing !== undefined && <FormModal title={editing ? 'Edit budget' : 'New budget'} table="budgets" row={editing} fields={fields}
        validate={(v) => (v.amount > 0 ? undefined : 'Limit must be more than zero.')} onClose={() => setEditing(undefined)} />}
    </Card>
  )
}
