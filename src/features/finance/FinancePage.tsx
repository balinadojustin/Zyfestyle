import { useState } from 'react'
import { PageHeader, Tabs } from '../../components/ui'
import { FormModal } from '../../components/FormModal'
import { Overview } from './Overview'
import { Expenses, EXPENSE_FIELDS, validateExpense } from './Expenses'
import { Budgets } from './Budgets'
import { Savings } from './Savings'
import { History } from './History'

const VIEWS = { Overview, Expenses, Budgets, Savings, History }

export default function FinancePage() {
  const [tab, setTab] = useState('Overview')
  const [adding, setAdding] = useState(false)
  const View = VIEWS[tab as keyof typeof VIEWS]
  return (
    <>
      <PageHeader title="Finance" sub="Our money, in one place" action={<button className="btn" onClick={() => setAdding(true)}>+ Expense</button>} />
      <Tabs tabs={Object.keys(VIEWS)} value={tab} onChange={setTab} />
      <View />
      {adding && <FormModal title="New expense" table="expenses" fields={EXPENSE_FIELDS} validate={validateExpense} onClose={() => setAdding(false)} />}
    </>
  )
}
