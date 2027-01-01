import { useState } from 'react'
import { BookOpen, CalendarPlus, Utensils, Wallet } from 'lucide-react'
import { useData } from '../../lib/data'
import { APP } from '../../config/app'
import { QUOTES } from '../../config/content'
import { Clover } from '../../components/Clover'
import { FormModal } from '../../components/FormModal'
import { EXPENSE_FIELDS, validateExpense } from '../finance/Expenses'
import { LOG_FIELDS, validateLog } from '../lifestyle/fields'
import { WIDGETS } from './widgets'
import { Feed } from './Feed'
import type { TableName } from '../../lib/types'
import type { Field } from '../../components/FormModal'

// One-tap buttons at the top of Home.
const QUICK: { label: string; icon: typeof Wallet; title: string; table: TableName; fields: Field[]; extra?: Record<string, unknown>; validate?: (v: Record<string, any>) => string | undefined }[] = [
  { label: 'Expense', icon: Wallet, title: 'New expense', table: 'expenses', fields: EXPENSE_FIELDS, validate: validateExpense },
  { label: 'Meal', icon: Utensils, title: 'New meal', table: 'logs', fields: LOG_FIELDS.meal, extra: { kind: 'meal' }, validate: validateLog },
  { label: 'Event', icon: CalendarPlus, title: 'New event', table: 'events', fields: [
    { name: 'title', label: 'Title', required: true }, { name: 'starts_on', label: 'Date', type: 'date', required: true },
    { name: 'start_time', label: 'Start time', type: 'time' }, { name: 'assignee', label: 'For', type: 'person', allowBoth: true }] },
  { label: 'Task', icon: BookOpen, title: 'New task', table: 'tasks', fields: [
    { name: 'title', label: 'Task title', required: true }, { name: 'subject', label: 'Subject / course' },
    { name: 'due_at', label: 'Deadline', type: 'datetime', default: '' }, { name: 'assignee', label: 'Assigned to', type: 'person', allowBoth: true }] },
]

export default function HomePage() {
  const { me, partner } = useData()
  const [quick, setQuick] = useState<(typeof QUICK)[number] | null>(null)
  const now = new Date()
  const hello = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening'
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5)
  return (
    <div className="space-y-4">
      <section className="hero fade-in relative overflow-hidden rounded-3xl p-5 shadow-md sm:p-7">
        <Clover size={150} className="pointer-events-none absolute -right-6 -top-6 !text-onbrand opacity-10" />
        <p className="text-sm opacity-80">{now.toLocaleDateString(APP.locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        <h1 className="text-2xl sm:text-3xl">{hello}, {me!.display_name}{partner && ` & ${partner.display_name}`} {me!.emoji}</h1>
        <p className="mt-2 text-sm italic opacity-90">{QUOTES[day % QUOTES.length]}</p>
      </section>
      <div className="grid grid-cols-4 gap-2">
        {QUICK.map((q) => <button key={q.label} onClick={() => setQuick(q)} className="card flex flex-col items-center gap-1 whitespace-nowrap !px-1 !py-3 text-xs font-bold transition active:scale-95"><q.icon size={22} className="text-brand" />+ {q.label}</button>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="order-2 min-w-0 lg:order-1"><Feed /></div>
        <div className="order-1 min-w-0 space-y-4 lg:order-2">{WIDGETS.map((W, i) => <W key={i} />)}</div>
      </div>
      {quick && <FormModal title={quick.title} table={quick.table} fields={quick.fields} extra={quick.extra} validate={quick.validate} onClose={() => setQuick(null)} />}
    </div>
  )
}
