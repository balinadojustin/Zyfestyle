import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useData } from '../../lib/data'
import { Card } from '../../components/ui'
import { weekDays } from '../../lib/lifestyle'
import { CHART_COLORS } from '../../config/categories'
import type { Row } from '../../lib/types'

export function WeekChart({ title, rows, field }: { title: string; rows: Row[]; field: string }) {
  const { people } = useData()
  const data = weekDays(rows, field).map((d) => ({ name: d.name, ...Object.fromEntries(people.map((p) => [p.display_name, d.rows.filter((r) => r.person_id === p.id).length])) }))
  return (
    <Card title={title}><div className="h-48"><ResponsiveContainer><BarChart data={data}>
      <XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis width={24} allowDecimals={false} tick={{ fontSize: 11 }} />
      <Tooltip contentStyle={{ background: 'rgb(var(--card))', borderRadius: 12 }} /><Legend />
      {people.map((p, i) => <Bar key={p.id} dataKey={p.display_name} fill={CHART_COLORS[i]} radius={[6, 6, 0, 0]} />)}
    </BarChart></ResponsiveContainer></div></Card>
  )
}
