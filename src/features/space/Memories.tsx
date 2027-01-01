import { RecordList } from '../../components/RecordList'
import { Photo } from '../../components/ui'
import type { Field } from '../../components/FormModal'
import { fmtDate, ymd } from '../../lib/dates'

export function Memories() {
  const fields: Field[] = [
    { name: 'title', label: 'Memorable moment', required: true },
    { name: 'memory_date', label: 'Date', type: 'date', required: true, default: ymd() },
    { name: 'caption', label: 'Caption', type: 'textarea' },
    { name: 'photo_path', label: 'Photo', type: 'photo' },
  ]
  return <RecordList title="Our scrapbook" table="memories" fields={fields} addLabel="Memory" empty="Your first memory goes here." sortBy="memory_date" nameKey="title"
    gridClass="grid gap-3 sm:grid-cols-2" render={(m) => (<>
      <Photo path={m.photo_path} alt={m.title} className="mb-2 aspect-[4/3] w-full rounded-xl object-cover" />
      <p className="text-xs text-muted">{fmtDate(m.memory_date, { month: 'long', day: 'numeric', year: 'numeric' })}</p>
      <p className="font-display text-lg">{m.title}</p>{m.caption && <p className="text-sm">{m.caption}</p>}
    </>)} />
}
