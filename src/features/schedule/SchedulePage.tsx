import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useData } from '../../lib/data'
import { Card, Empty, PageHeader, RowActions, Tabs, useToast } from '../../components/ui'
import { FormModal, type Field } from '../../components/FormModal'
import { EVENT_CATEGORIES } from '../../config/categories'
import { occurrences, type Occurrence } from '../../lib/recurrence'
import { addDays, fmtClock, fmtDate, parseYmd, startOfMonth, startOfWeek, ymd } from '../../lib/dates'
import type { Row } from '../../lib/types'

const fields = (date: string): Field[] => [
  { name: 'title', label: 'Title', required: true },
  { name: 'starts_on', label: 'Date', type: 'date', required: true, default: date },
  { name: 'category', label: 'Category', type: 'select', options: Object.keys(EVENT_CATEGORIES) },
  { name: 'start_time', label: 'Start time', type: 'time' },
  { name: 'end_time', label: 'End time', type: 'time' },
  { name: 'assignee', label: 'For', type: 'person', allowBoth: true },
  { name: 'recurrence', label: 'Repeats', type: 'select', options: [['none', 'Does not repeat'], ['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly'], ['yearly', 'Yearly']] },
  { name: 'repeat_until', label: 'Repeat until', type: 'date' },
  { name: 'reminder_minutes', label: 'Reminder', type: 'select', options: [['', 'None'], ['0', 'At start'], ['10', '10 minutes before'], ['60', '1 hour before'], ['1440', '1 day before']] },
  { name: 'location', label: 'Location' },
  { name: 'description', label: 'Description', type: 'textarea' },
]
const validate = (v: Record<string, any>) => {
  if (v.start_time && v.end_time && v.end_time < v.start_time) return 'End time is before start time.'
  if (v.repeat_until && v.repeat_until < v.starts_on) return '"Repeat until" is before the event date.'
}

export default function SchedulePage() {
  const { data, nameOf, remove } = useData()
  const toast = useToast()
  const [view, setView] = useState('Month')
  const [day, setDay] = useState(ymd())
  const [editing, setEditing] = useState<Row | null | undefined>()
  const date = parseYmd(day)

  const step = (n: number) => setDay(ymd(view === 'Month' ? new Date(date.getFullYear(), date.getMonth() + n, 1) : addDays(date, view === 'Week' ? 7 * n : n)))
  const gridStart = startOfWeek(startOfMonth(date))
  const month = occurrences(data.events, gridStart, addDays(gridStart, 41))
  const from = view === 'Week' ? startOfWeek(date) : date
  const agenda = occurrences(data.events, from, view === 'Week' ? addDays(from, 6) : from)
  const title = view === 'Month' ? date.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })
    : view === 'Week' ? `${fmtDate(from)} – ${fmtDate(addDays(from, 6))}` : fmtDate(day, { weekday: 'long', month: 'long', day: 'numeric' })

  const row = (o: Occurrence) => (
    <div key={o.id + o.date} className="my-1.5 flex items-start gap-2 rounded-2xl border border-line p-2 pl-3" style={{ borderLeft: `5px solid ${EVENT_CATEGORIES[o.category] ?? '#999'}` }}>
      <div className="min-w-0 flex-1 break-words">
        <p className="font-bold">{o.title}</p>
        <p className="text-xs text-muted">{o.start_time ? `${fmtClock(o.start_time)}${o.end_time ? `–${fmtClock(o.end_time)}` : ''}` : 'All day'} · {o.category} · {nameOf(o.assignee)}{o.location && ` · ${o.location}`}{o.recurrence !== 'none' && ` · repeats ${o.recurrence}`}</p>
        {o.description && <p className="text-sm">{o.description}</p>}
      </div>
      <RowActions label={o.recurrence !== 'none' ? `${o.title} (all repeats)` : o.title} onEdit={() => setEditing(data.events.find((e) => e.id === o.id))} onDelete={() => remove('events', o)} />
    </div>)

  return (
    <>
      <PageHeader title="Schedule" sub="Our shared calendar" action={<div className="flex gap-2">
        {'Notification' in window && Notification.permission === 'default' && <button className="btn btn-soft" onClick={() => Notification.requestPermission().then((p) => toast(p === 'granted' ? 'Notifications on' : 'Notifications not allowed'))}>Enable alerts</button>}
        <button className="btn" onClick={() => setEditing(null)}>+ Event</button></div>} />
      <Tabs tabs={['Day', 'Week', 'Month']} value={view} onChange={setView} />
      <Card className="!p-2 sm:!p-4">
        <div className="mb-2 flex items-center justify-between">
          <button className="icon-btn" onClick={() => step(-1)} aria-label="Previous"><ChevronLeft /></button>
          <button className="text-center font-display text-lg" onClick={() => setDay(ymd())} title="Back to today">{title}</button>
          <button className="icon-btn" onClick={() => step(1)} aria-label="Next"><ChevronRight /></button>
        </div>
        {view === 'Month' && <div className="grid grid-cols-7 gap-1 text-center text-xs">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <b key={d} className="text-muted">{d}</b>)}
          {Array.from({ length: 42 }, (_, i) => { const d = addDays(gridStart, i), key = ymd(d), list = month.filter((o) => o.date === key)
            return <button key={key} onClick={() => setDay(key)} aria-label={`${fmtDate(key)}, ${list.length} events`} aria-pressed={key === day}
              className={`min-h-[52px] min-w-0 rounded-xl border p-1 sm:min-h-[84px] ${key === day ? 'border-brand bg-soft' : 'border-transparent'} ${d.getMonth() !== date.getMonth() ? 'opacity-40' : ''}`}>
              <span className={`mx-auto block w-6 rounded-full ${key === ymd() ? 'bg-brand text-onbrand' : ''}`}>{d.getDate()}</span>
              <span className="flex flex-wrap justify-center gap-0.5 sm:hidden">{list.slice(0, 4).map((o) => <i key={o.id} className="h-1.5 w-1.5 rounded-full" style={{ background: EVENT_CATEGORIES[o.category] }} />)}</span>
              <span className="hidden sm:block">{list.slice(0, 2).map((o) => <span key={o.id} className="block truncate rounded px-1 text-left" style={{ background: `${EVENT_CATEGORIES[o.category]}33` }}>{o.title}</span>)}{list.length > 2 && <span className="text-muted">+{list.length - 2}</span>}</span>
            </button> })}
        </div>}
        {view === 'Week' && Array.from({ length: 7 }, (_, i) => { const key = ymd(addDays(from, i)), list = agenda.filter((o) => o.date === key)
          return <div key={key} className="border-b border-line py-2"><p className="text-sm font-bold">{fmtDate(key, { weekday: 'long', month: 'short', day: 'numeric' })}</p>{list.map(row)}{!list.length && <p className="text-xs text-muted">Free</p>}</div> })}
        {view === 'Day' && (agenda.length ? agenda.map(row) : <Empty text="Nothing scheduled." />)}
      </Card>
      {view === 'Month' && <Card className="mt-4" title={fmtDate(day, { weekday: 'long', month: 'long', day: 'numeric' })}>
        {agenda.length ? agenda.map(row) : <Empty text="Nothing scheduled." />}</Card>}
      {editing !== undefined && <FormModal title={editing ? (editing.recurrence !== 'none' ? 'Edit event (all repeats)' : 'Edit event') : 'New event'} table="events"
        row={editing} fields={fields(day)} validate={validate} onClose={() => setEditing(undefined)} />}
    </>
  )
}
