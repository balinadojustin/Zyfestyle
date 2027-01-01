import { useState } from 'react'
import { useData } from '../../lib/data'
import { Card, Empty, PageHeader, Progress, RowActions, Tabs, useAction } from '../../components/ui'
import { FormModal, type Field } from '../../components/FormModal'
import { PRIORITIES, TASK_KINDS, TASK_STATUSES } from '../../config/categories'
import { fmtDate, fmtDateTime, ymd } from '../../lib/dates'
import type { Row } from '../../lib/types'

const FIELDS: Field[] = [
  { name: 'title', label: 'Task title', required: true },
  { name: 'subject', label: 'Subject / course' },
  { name: 'kind', label: 'Type', type: 'select', options: TASK_KINDS },
  { name: 'priority', label: 'Priority', type: 'select', options: PRIORITIES, default: 'Medium' },
  { name: 'assignee', label: 'Assigned to', type: 'person', allowBoth: true },
  { name: 'status', label: 'Status', type: 'select', options: TASK_STATUSES },
  { name: 'due_at', label: 'Deadline', type: 'datetime', default: '' },
  { name: 'description', label: 'Description', type: 'textarea' },
]
const done = (t: Row) => t.status === 'Completed'
const overdue = (t: Row) => !done(t) && t.due_at && new Date(t.due_at) < new Date()
const byDue = (a: Row, b: Row) => (a.due_at ?? '9999').localeCompare(b.due_at ?? '9999')
const stamp = (status: string, old?: Row | null) => ({ completed_at: status === 'Completed' ? old?.completed_at ?? new Date().toISOString() : null })

export default function AcademicsPage() {
  const { data, people, nameOf, save, remove } = useData()
  const run = useAction()
  const [tab, setTab] = useState('To-do')
  const [who, setWho] = useState('')
  const [editing, setEditing] = useState<Row | null | undefined>()
  const tasks = data.tasks.filter((t) => !who || !t.assignee || t.assignee === who).sort(byDue)
  const setStatus = (t: Row, status: string) => run(() => save('tasks', { status, ...stamp(status, t) }, t.id))

  const item = (t: Row) => (
    <div key={t.id} className="flex items-start gap-2 border-b border-line py-2">
      <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={done(t)} aria-label={`Mark "${t.title}" completed`} onChange={() => setStatus(t, done(t) ? 'Not Started' : 'Completed')} />
      <div className="min-w-0 flex-1 break-words">
        <p className={`font-bold ${done(t) ? 'text-muted line-through' : ''}`}>{t.title}</p>
        <p className="text-xs text-muted">{t.kind}{t.subject && ` · ${t.subject}`} · {nameOf(t.assignee)} · <span className={t.priority === 'High' ? 'font-bold text-danger' : ''}>{t.priority}</span></p>
        {t.due_at && <p className={`text-xs ${overdue(t) ? 'font-bold text-danger' : ''}`}>{overdue(t) ? 'Overdue: ' : 'Due '}{fmtDateTime(t.due_at)}</p>}
        {t.description && <p className="text-sm">{t.description}</p>}
        <select className="mt-1 rounded-lg border border-line bg-bg px-2 py-1 text-xs" aria-label={`Status of ${t.title}`} value={t.status} onChange={(e) => setStatus(t, e.target.value)}>{TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      <RowActions label={t.title} onEdit={() => setEditing(t)} onDelete={() => remove('tasks', t)} />
    </div>)

  const open = tasks.filter((t) => !done(t))
  const dated = tasks.filter((t) => t.due_at && t.kind !== 'To-do')
  const days = [...new Set(dated.filter((t) => ymd(t.due_at) >= ymd()).map((t) => ymd(t.due_at)))]
  return (
    <>
      <PageHeader title="Academics" sub="Our student life" action={<button className="btn" onClick={() => setEditing(null)}>+ Task</button>} />
      <Tabs tabs={['To-do', 'Calendar', 'Progress']} value={tab} onChange={setTab} />
      {tab !== 'Progress' && <select className="input mb-3 !w-auto" aria-label="Filter by person" value={who} onChange={(e) => setWho(e.target.value)}><option value="">Everyone</option>{people.map((p) => <option key={p.id} value={p.id}>{p.display_name}</option>)}</select>}
      {tab === 'To-do' && <div className="space-y-4">
        <Card title={`Pending (${open.length})`}>{open.map(item)}{!open.length && <Empty text="Nothing pending." />}</Card>
        <Card title={`Completed (${tasks.length - open.length})`}><details><summary className="cursor-pointer text-sm text-muted">Show completed</summary>{tasks.filter(done).map(item)}</details></Card>
      </div>}
      {tab === 'Calendar' && <Card title="Upcoming academic dates">
        {days.map((d) => <div key={d} className="mb-2"><p className="font-display">{fmtDate(d, { weekday: 'long', month: 'long', day: 'numeric' })}</p>{dated.filter((t) => ymd(t.due_at) === d).map(item)}</div>)}
        {!days.length && <Empty text="Add a task with a type and deadline (quiz, exam, research…) to see it here." />}
      </Card>}
      {tab === 'Progress' && <div className="grid gap-4 sm:grid-cols-2">
        {people.map((p) => {
          const mine = data.tasks.filter((t) => !t.assignee || t.assignee === p.id)
          const n = mine.filter(done).length
          const week = mine.filter((t) => done(t) && t.completed_at && Date.now() - new Date(t.completed_at).getTime() < 7 * 864e5).length
          const next = mine.filter((t) => !done(t) && t.due_at && !overdue(t)).sort(byDue).slice(0, 3)
          return <Card key={p.id} title={`${p.emoji} ${p.display_name}`}>
            <Progress ratio={mine.length ? n / mine.length : 0} />
            <p className="mt-1 text-sm font-bold">{mine.length ? Math.round((n / mine.length) * 100) : 0}% complete</p>
            <ul className="text-sm"><li>Completed: {n}</li><li>Pending: {mine.length - n}</li><li className={mine.some(overdue) ? 'text-danger' : ''}>Overdue: {mine.filter(overdue).length}</li><li>Finished in last 7 days: {week}</li></ul>
            <p className="mt-2 text-xs font-bold text-muted">Upcoming deadlines</p>
            {next.map((t) => <p key={t.id} className="text-sm">{fmtDate(t.due_at)} · {t.title}</p>)}{!next.length && <p className="text-sm text-muted">None</p>}
          </Card>
        })}
        <p className="text-xs text-muted sm:col-span-2">Tasks for "Both of us" count for each person.</p>
      </div>}
      {editing !== undefined && <FormModal title={editing ? 'Edit task' : 'New task'} row={editing} fields={FIELDS} onClose={() => setEditing(undefined)}
        onSubmit={(v) => save('tasks', { ...v, ...stamp(v.status, editing) }, editing?.id)} />}
    </>
  )
}
