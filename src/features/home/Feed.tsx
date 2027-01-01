import { useState } from 'react'
import { useData } from '../../lib/data'
import { Card, Empty, Photo, RowActions, useAction } from '../../components/ui'
import { FormModal, type Field } from '../../components/FormModal'
import { POST_CATEGORIES, REACTIONS } from '../../config/categories'
import { fmtDateTime } from '../../lib/dates'
import { peso } from '../../lib/money'
import type { Row } from '../../lib/types'

const FIELDS: Field[] = [
  { name: 'body', label: "What's the update?", type: 'textarea', required: true, max: 2000 },
  { name: 'category', label: 'Category', type: 'select', options: POST_CATEGORIES },
  { name: 'amount', label: 'Amount ₱ (optional)', type: 'number', min: 0 },
  { name: 'occurred_at', label: 'Date and time', type: 'datetime', required: true },
  { name: 'photo_path', label: 'Photo (optional)', type: 'photo' },
]

function Post({ post, onEdit }: { post: Row; onEdit: () => void }) {
  const { data, userId, nameOf, people, save, remove } = useData()
  const run = useAction()
  const reactions = data.post_reactions.filter((r) => r.post_id === post.id)
  const react = (emoji: string) => {
    const mine = reactions.find((r) => r.user_id === userId && r.emoji === emoji)
    run(() => (mine ? remove('post_reactions', mine) : save('post_reactions', { post_id: post.id, emoji })))
  }
  return (
    <article className="border-t border-line py-3 first:border-0">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm"><b>{people.find((p) => p.id === post.author_id)?.emoji} {nameOf(post.author_id)}</b> <span className="text-xs text-muted">{fmtDateTime(post.occurred_at)}</span> <span className="chip">{post.category}</span></p>
        {post.author_id === userId && <RowActions label="this update" onEdit={onEdit} onDelete={() => remove('posts', post)} />}
      </div>
      <p className="whitespace-pre-wrap break-words">{post.body}</p>
      {post.amount != null && <p className="font-bold text-brand">{peso(post.amount)}</p>}
      <div className="mt-2"><Photo path={post.photo_path} alt="Attached to update" /></div>
      <div className="mt-2 flex flex-wrap items-center gap-1">
        {REACTIONS.map((e) => {
          const n = reactions.filter((r) => r.emoji === e).length
          const mine = reactions.some((r) => r.emoji === e && r.user_id === userId)
          return <button key={e} onClick={() => react(e)} aria-pressed={mine} aria-label={`React ${e}`} className={`rounded-full border px-2 py-0.5 text-sm ${mine ? 'border-brand bg-soft' : 'border-line'}`}>{e}{n > 0 && ` ${n}`}</button>
        })}
      </div>
    </article>
  )
}

export function Feed() {
  const { data } = useData()
  const [editing, setEditing] = useState<Row | null | undefined>()
  const [limit, setLimit] = useState(15)
  const posts = [...data.posts].sort((a, b) => b.occurred_at.localeCompare(a.occurred_at))
  return (
    <Card title="Our Daily Update" action={<button className="btn" onClick={() => setEditing(null)}>+ Post</button>}>
      {posts.slice(0, limit).map((p) => <Post key={p.id} post={p} onEdit={() => setEditing(p)} />)}
      {!posts.length && <Empty text="No updates yet. Share the first one." />}
      {posts.length > limit && <button className="btn btn-soft w-full" onClick={() => setLimit(limit + 15)}>Show older</button>}
      {editing !== undefined && <FormModal title={editing ? 'Edit update' : 'New update'} table="posts" row={editing} fields={FIELDS} onClose={() => setEditing(undefined)} />}
    </Card>
  )
}
