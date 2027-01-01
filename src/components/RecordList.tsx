/** Title + "add" button + list with edit/delete for any table. The quickest way to add a new tracker. */
import { useState, type ReactNode } from 'react'
import { useData } from '../lib/data'
import { Card, Empty, RowActions } from './ui'
import { FormModal, type Field } from './FormModal'
import type { Row, TableName } from '../lib/types'

type Props = {
  title: string; table: TableName; fields: Field[]; addLabel: string; empty: string
  sortBy: string; render: (row: Row) => ReactNode; nameKey: string
  where?: (row: Row) => boolean            // show only some rows
  extra?: Record<string, unknown>          // values added to every new row
  validate?: (v: Record<string, any>) => string | undefined
  gridClass?: string
}
export function RecordList({ title, table, fields, addLabel, empty, sortBy, render, nameKey, where, extra, validate, gridClass }: Props) {
  const { data, remove } = useData()
  const [editing, setEditing] = useState<Row | null | undefined>()
  const [limit, setLimit] = useState(30)
  const rows = data[table].filter(where ?? (() => true)).sort((a, b) => String(b[sortBy]).localeCompare(String(a[sortBy])))
  return (
    <Card title={title} action={<button className="btn" onClick={() => setEditing(null)}>+ {addLabel}</button>}>
      <div className={gridClass}>
        {rows.slice(0, limit).map((r) => (
          <div key={r.id} className={gridClass ? 'rounded-2xl border border-line p-3' : 'flex items-start gap-2 border-b border-line py-2'}>
            <div className="min-w-0 flex-1 break-words">{render(r)}</div>
            <div className={gridClass ? 'flex justify-end' : ''}><RowActions label={String(r[nameKey]).slice(0, 40)} onEdit={() => setEditing(r)} onDelete={() => remove(table, r)} /></div>
          </div>))}
      </div>
      {!rows.length && <Empty text={empty} />}
      {rows.length > limit && <button className="btn btn-soft mt-2 w-full" onClick={() => setLimit(limit + 30)}>Show more</button>}
      {editing !== undefined && <FormModal title={editing ? `Edit ${addLabel.toLowerCase()}` : `New ${addLabel.toLowerCase()}`} table={table} row={editing} extra={extra} fields={fields} validate={validate} onClose={() => setEditing(undefined)} />}
    </Card>
  )
}
