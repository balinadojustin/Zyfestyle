import { useState } from 'react'
import { useData } from '../../lib/data'
import { Card, Empty, Progress, RowActions } from '../../components/ui'
import { FormModal, type Field } from '../../components/FormModal'
import { peso, sum } from '../../lib/money'
import { fmtDate, ymd } from '../../lib/dates'
import type { Row } from '../../lib/types'

const GOAL: Field[] = [
  { name: 'name', label: 'Goal name', required: true, suggestions: ['Date fund', 'Travel fund', 'Emergency fund', 'Personal savings', 'Gadget fund'] },
  { name: 'emoji', label: 'Icon', type: 'select', options: ['🌱', '💚', '✈️', '🚨', '📱', '🏠', '🎓', '🎁'] },
  { name: 'target_amount', label: 'Target ₱', type: 'number', required: true },
  { name: 'target_date', label: 'Target date', type: 'date' },
]
const GIVE: Field[] = [
  { name: 'amount', label: 'Amount ₱ (negative to withdraw)', type: 'number', required: true },
  { name: 'user_id', label: 'By', type: 'person' },
  { name: 'contributed_on', label: 'Date', type: 'date', required: true },
  { name: 'note', label: 'Note' },
]

export function Savings() {
  const { data, people, nameOf, remove } = useData()
  const [goal, setGoal] = useState<Row | null | undefined>()
  const [give, setGive] = useState<{ goal: Row; row?: Row } | null>(null)
  return (
    <div className="space-y-4">
      <button className="btn" onClick={() => setGoal(null)}>+ Savings goal</button>
      {!data.savings_goals.length && <Card><Empty text="No goals yet. A date fund is a nice first one." /></Card>}
      <div className="grid gap-4 sm:grid-cols-2">
        {data.savings_goals.map((g) => {
          const list = data.savings_contributions.filter((c) => c.goal_id === g.id).sort((a, b) => b.contributed_on.localeCompare(a.contributed_on))
          const saved = sum(list, (c) => c.amount), ratio = saved / Number(g.target_amount)
          return (
            <Card key={g.id} title={`${g.emoji} ${g.name}`} action={<RowActions label={g.name} onEdit={() => setGoal(g)} onDelete={() => remove('savings_goals', g)} />}>
              <p className="font-display text-2xl">{peso(saved)} <span className="text-sm text-muted">of {peso(g.target_amount)}</span></p>
              <Progress ratio={ratio} />
              <p className="mt-1 text-xs text-muted">{Math.round(ratio * 100)}%{g.target_date && ` · by ${fmtDate(g.target_date, { month: 'short', day: 'numeric', year: 'numeric' })}`}{ratio >= 1 && ' · Goal reached 🎉'}</p>
              <p className="my-2 text-sm">{people.map((p) => `${p.display_name}: ${peso(sum(list.filter((c) => c.user_id === p.id), (c) => c.amount))}`).join(' · ')}</p>
              <button className="btn btn-soft w-full" onClick={() => setGive({ goal: g })}>Add contribution</button>
              {list.length > 0 && <details className="mt-2 text-sm"><summary className="cursor-pointer text-muted">History ({list.length})</summary>
                {list.map((c) => <div key={c.id} className="flex items-center justify-between gap-2"><span>{fmtDate(c.contributed_on)} · {nameOf(c.user_id)} · {peso(c.amount)} {c.note}</span>
                  <RowActions label={`${peso(c.amount)} contribution`} onEdit={() => setGive({ goal: g, row: c })} onDelete={() => remove('savings_contributions', c)} /></div>)}
              </details>}
            </Card>)
        })}
      </div>
      {goal !== undefined && <FormModal title={goal ? 'Edit goal' : 'New goal'} table="savings_goals" row={goal} fields={GOAL}
        validate={(v) => (v.target_amount > 0 ? undefined : 'Target must be more than zero.')} onClose={() => setGoal(undefined)} />}
      {give && <FormModal title={`Contribution · ${give.goal.name}`} table="savings_contributions" row={give.row} extra={{ goal_id: give.goal.id }}
        fields={GIVE.map((f) => (f.name === 'contributed_on' ? { ...f, default: ymd() } : f))}
        validate={(v) => (v.amount ? undefined : 'Amount cannot be zero.')} onClose={() => setGive(null)} />}
    </div>
  )
}
