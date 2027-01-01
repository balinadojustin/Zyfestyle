import { useState } from 'react'
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useData } from '../../lib/data'
import { Card, PageHeader, Photo, Tabs } from '../../components/ui'
import { RecordList } from '../../components/RecordList'
import { CHART_COLORS, DRINK_UNITS } from '../../config/categories'
import { averageTime, weekDays } from '../../lib/lifestyle'
import { fmtDateTime, minutesToClock, ymd } from '../../lib/dates'
import { peso, sum } from '../../lib/money'
import type { Row } from '../../lib/types'
import { LOG_FIELDS, validateLog } from './fields'

const TABS = { Meals: 'meal', Drinks: 'drink', Activities: 'activity' } as const

function Summary({ kind, rows, id }: { kind: string; rows: Row[]; id: string }) {
  const mine = rows.filter((r) => !r.person_id || r.person_id === id)
  const today = mine.filter((r) => ymd(r.happened_at) === ymd())
  const week = weekDays(mine, 'happened_at').flatMap((d) => d.rows)
  const line = (label: string, value: string | number) => <li key={label} className="flex justify-between gap-2"><span>{label}</span><b className="text-right">{value}</b></li>
  if (kind === 'meal') return <ul className="text-sm">
    {['Breakfast', 'Lunch', 'Dinner'].map((t) => { const a = averageTime(mine.filter((m) => m.type === t).map((m) => m.happened_at)); return line(`Usual ${t.toLowerCase()}`, a === null ? '—' : minutesToClock(a)) })}
    {line('Meals this week', week.length)}</ul>
  if (kind === 'drink') return <ul className="text-sm">
    {line('Today', DRINK_UNITS.map((u) => [u, sum(today.filter((r) => r.unit === u), (r) => r.quantity)] as const).filter(([, n]) => n).map(([u, n]) => `${n} ${u}`).join(', ') || 'Nothing yet')}
    {line('Water entries today', today.filter((r) => r.type === 'Water').length)}
    {line('Drinks this week', week.length)}</ul>
  return <ul className="text-sm">
    {line('Logged today', `${(sum(today, (r) => r.minutes) / 60).toFixed(1)} h`)}
    {line('Logged this week', `${(sum(week, (r) => r.minutes) / 60).toFixed(1)} h`)}</ul>
}

export default function LifestylePage() {
  const { data, people, nameOf } = useData()
  const [tab, setTab] = useState<keyof typeof TABS>('Meals')
  const kind = TABS[tab]
  const rows = data.logs.filter((r) => r.kind === kind)
  const chart = weekDays(rows, 'happened_at').map((d) => ({ name: d.name, ...Object.fromEntries(people.map((p) => [p.display_name, d.rows.filter((r) => !r.person_id || r.person_id === p.id).length])) }))
  return (
    <>
      <PageHeader title="Our Lifestyle" sub="Eating, drinking and daily life" />
      <Tabs tabs={Object.keys(TABS)} value={tab} onChange={(t) => setTab(t as keyof typeof TABS)} />
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {people.map((p) => <Card key={p.id} title={`${p.emoji} ${p.display_name}`}><Summary kind={kind} rows={rows} id={p.id} /></Card>)}
        </div>
        <Card title="This week"><div className="h-44"><ResponsiveContainer><BarChart data={chart}>
          <XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis width={24} allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip contentStyle={{ background: 'rgb(var(--card))', borderRadius: 12 }} /><Legend />
          {people.map((p, i) => <Bar key={p.id} dataKey={p.display_name} fill={CHART_COLORS[i]} radius={[6, 6, 0, 0]} />)}
        </BarChart></ResponsiveContainer></div></Card>
        <RecordList key={kind} title={tab} table="logs" fields={LOG_FIELDS[kind]} extra={{ kind }} where={(r) => r.kind === kind} addLabel={kind[0].toUpperCase() + kind.slice(1)}
          empty={`No ${tab.toLowerCase()} recorded yet.`} sortBy="happened_at" nameKey="name" validate={validateLog} render={(r) => (<>
            <p><b>{r.name}</b> {r.type && <span className="chip">{r.type}</span>}</p>
            <p className="text-xs text-muted">{nameOf(r.person_id)} · {fmtDateTime(r.happened_at)}{r.quantity != null && ` · ${Number(r.quantity)} ${r.unit}`}{r.minutes != null && ` · ${r.minutes} min`}{r.location && ` · ${r.location}`}{r.cost != null && ` · ${peso(r.cost)}`}</p>
            {r.notes && <p className="text-sm">{r.notes}</p>}
            <Photo path={r.photo_path} alt={r.name} className="mt-1 h-24 w-24 rounded-2xl object-cover" />
          </>)} />
      </div>
    </>
  )
}
