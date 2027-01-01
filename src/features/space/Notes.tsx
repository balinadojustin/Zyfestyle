import { useState, type FormEvent } from 'react'
import { useData } from '../../lib/data'
import { Card, Empty, RowActions, useAction } from '../../components/ui'
import { FormModal } from '../../components/FormModal'
import { fmtDateTime } from '../../lib/dates'
import type { Row } from '../../lib/types'

export function Notes() {
  const { data, userId, partner, nameOf, save, remove } = useData()
  const run = useAction()
  const [text, setText] = useState('')
  const [editing, setEditing] = useState<Row | null>(null)
  async function send(e: FormEvent) {
    e.preventDefault()
    if (text.trim() && (await run(() => save('notes', { body: text.trim() }), 'Note sent 💚'))) setText('')
  }
  const notes = [...data.notes].sort((a, b) => b.created_at.localeCompare(a.created_at))
  return (
    <div className="space-y-4">
      <Card title={`A note for ${partner?.display_name ?? 'your person'}`}>
        <form onSubmit={send} className="space-y-2"><textarea className="input" rows={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder="I appreciate you because…" aria-label="Appreciation note" /><button className="btn w-full" disabled={!text.trim()}>Leave note</button></form>
      </Card>
      {!notes.length && <Card><Empty text="No notes yet." /></Card>}
      <div className="grid gap-3 sm:grid-cols-2">
        {notes.map((n) => <div key={n.id} className={`fade-in rounded-3xl border border-line p-4 shadow-sm ${n.from_id === userId ? 'bg-card' : 'bg-soft'}`}>
          <p className="whitespace-pre-wrap break-words font-display text-lg">{n.body}</p>
          <div className="mt-2 flex items-center justify-between text-xs text-muted"><span>— {nameOf(n.from_id)}, {fmtDateTime(n.created_at)}</span>
            {n.from_id === userId && <RowActions label="this note" onEdit={() => setEditing(n)} onDelete={() => remove('notes', n)} />}</div>
        </div>)}
      </div>
      {editing && <FormModal title="Edit note" table="notes" row={editing} fields={[{ name: 'body', label: 'Note', type: 'textarea', required: true }]} onClose={() => setEditing(null)} />}
    </div>
  )
}
