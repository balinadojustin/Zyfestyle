/** Backup and restore from inside the app: no command line and no secret keys. */
import { supabase } from './supabase'
import { TABLES } from './data'
import { download } from './csv'
import { ymd } from './dates'
import type { Row, TableName } from './types'

const OWNER: Partial<Record<TableName, string>> = { posts: 'author_id', post_reactions: 'user_id', notes: 'from_id' }
type Backup = { app: 'zyfestyle'; data: Record<TableName, Row[]>; photos: Record<string, string> }

const toDataUrl = (b: Blob) => new Promise<string>((ok, fail) => {
  const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = () => fail(r.error); r.readAsDataURL(b)
})

export async function makeBackup(data: Record<TableName, Row[]>) {
  const photos: Record<string, string> = {}
  let missed = 0
  const paths = Object.values(data).flat().flatMap((r) => [r.photo_path, r.receipt_path]).filter(Boolean) as string[]
  for (const path of paths) {
    const { data: blob } = await supabase.storage.from('media').download(path)
    if (blob) photos[path] = await toDataUrl(blob); else missed++
  }
  const file: Backup = { app: 'zyfestyle', data, photos }
  download(`zyfestyle-backup-${ymd()}.json`, JSON.stringify(file), 'application/json')
  return { photos: Object.keys(photos).length, missed }
}

/** Adds back records that are missing. Never overwrites or deletes. */
export async function restoreBackup(text: string, userId: string, current: Row[]) {
  let backup: Backup
  try { backup = JSON.parse(text) } catch { throw new Error('That file is not a Zyfestyle backup.') }
  if (backup?.app !== 'zyfestyle' || !backup.data?.profiles) throw new Error('That file is not a Zyfestyle backup.')

  // In a new Supabase project the user ids differ, so match people by display name.
  let body = JSON.stringify(backup.data)
  for (const old of backup.data.profiles) {
    if (current.some((p) => p.id === old.id)) continue
    const match = current.find((p) => p.display_name === old.display_name)
    if (!match) throw new Error(`First set your two display names to match the backup: ${backup.data.profiles.map((p) => p.display_name).join(' and ')}.`)
    body = body.replaceAll(old.id, match.id)
  }
  const data: Backup['data'] = JSON.parse(body)

  for (const [path, url] of Object.entries(backup.photos ?? {})) {
    const blob = await (await fetch(url)).blob()
    await supabase.storage.from('media').upload(path, blob, { contentType: blob.type }) // fails harmlessly if present
  }
  let added = 0, skipped = 0
  const put = (t: TableName, rows: Row | Row[]) => supabase.from(t).upsert(rows, { onConflict: 'id', ignoreDuplicates: true }).select('id')
  for (const t of TABLES.filter((t) => t !== 'profiles')) {
    const owner = OWNER[t]
    const rows = (data[t] ?? []).filter((r) => !owner || r[owner] === userId) // each person restores their own words
    if (!rows.length) continue
    const batch = await put(t, rows)
    if (!batch.error) { added += batch.data.length; continue }
    for (const row of rows) { // one bad row should not stop the others
      const one = await put(t, row)
      if (one.error) skipped++; else added += one.data.length
    }
  }
  return { added, skipped }
}
