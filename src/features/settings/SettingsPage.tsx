import { useState, type ChangeEvent } from 'react'
import { Download, LogOut, Upload } from 'lucide-react'
import { useData } from '../../lib/data'
import { supabase } from '../../lib/supabase'
import { Card, PageHeader, useAction, useToast } from '../../components/ui'
import { FormModal } from '../../components/FormModal'
import { ACCENTS, useTheme, type Mode } from '../../lib/theme'
import { makeBackup, restoreBackup } from '../../lib/backup'
import { useSession } from '../../lib/auth'

export default function SettingsPage() {
  const { data, people, userId, me, reload, online } = useData()
  const { email } = useSession()
  const theme = useTheme()
  const toast = useToast()
  const run = useAction()
  const [modal, setModal] = useState<'profile' | 'password' | null>(null)
  const [busy, setBusy] = useState('')

  const backup = () => run(async () => {
    setBusy('Preparing backup…')
    try { const r = await makeBackup(data); toast(r.missed ? `Saved, but ${r.missed} photos could not be read` : 'Backup saved', Boolean(r.missed)) }
    finally { setBusy('') }
  })
  function restore(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !confirm('Add back any records from this file that are missing now?')) return
    run(async () => {
      setBusy('Restoring…')
      try {
        const r = await restoreBackup(await file.text(), userId, people)
        await reload()
        toast(`Restored ${r.added} records${r.skipped ? `, ${r.skipped} skipped` : ''}`)
      } finally { setBusy('') }
    })
  }
  const pick = (on: boolean) => `btn ${on ? '' : 'btn-soft'}`
  return (
    <div className="space-y-4">
      <PageHeader title="Settings" />
      <Card title="Profiles">
        {people.map((p) => <p key={p.id} className="flex items-center gap-2 py-1"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full" style={{ background: `${p.color}33` }}>{p.emoji}</span><b>{p.display_name}</b>{p.id === userId && <span className="break-all text-xs text-muted">(you{email && ` · ${email}`})</span>}</p>)}
        <div className="mt-2 flex flex-wrap gap-2"><button className="btn" onClick={() => setModal('profile')}>Edit my profile</button><button className="btn btn-soft" onClick={() => setModal('password')}>Change password</button></div>
      </Card>
      <Card title="Appearance">
        <div className="mb-3 flex flex-wrap gap-2">{(['system', 'light', 'dark'] as Mode[]).map((m) => <button key={m} className={`${pick(theme.mode === m)} capitalize`} aria-pressed={theme.mode === m} onClick={() => theme.setMode(m)}>{m}</button>)}</div>
        <div className="flex flex-wrap gap-2">{Object.entries(ACCENTS).map(([k, label]) => <button key={k} className={pick(theme.accent === k)} aria-pressed={theme.accent === k} onClick={() => theme.setAccent(k)}>{label}</button>)}</div>
      </Card>
      <Card title="Add to home screen">
        <p className="text-sm"><b>Android (Chrome):</b> menu ⋮ then "Install app" or "Add to Home screen".</p>
        <p className="text-sm"><b>iPhone (Safari):</b> Share button, then "Add to Home Screen". Sign in once more inside the new app.</p>
      </Card>
      <Card title="Your data">
        <p className="mb-2 text-sm text-muted">The backup includes records and photos. Make one every month and keep it somewhere private. For a spreadsheet of expenses, use Finance, then History.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn" disabled={Boolean(busy) || !online} onClick={backup}><Download size={18} />Download backup</button>
          <label className={`btn btn-soft cursor-pointer ${busy || !online ? 'pointer-events-none opacity-50' : ''}`}><Upload size={18} />Restore backup<input type="file" accept="application/json,.json" className="sr-only" onChange={restore} /></label>
        </div>
        {busy && <p className="mt-2 text-sm" role="status">{busy}</p>}
      </Card>
      <button className="btn btn-danger" onClick={() => supabase.auth.signOut({ scope: 'local' })}><LogOut size={18} />Sign out</button>
      {modal === 'profile' && <FormModal title="My profile" table="profiles" row={me} onClose={() => setModal(null)} fields={[
        { name: 'display_name', label: 'Display name', required: true, max: 40 },
        { name: 'emoji', label: 'My icon', type: 'select', options: ['🍀', '🌷', '🐻', '🐱', '🐶', '🌙', '⭐', '🌻', '🐰', '🦊'] },
        { name: 'color', label: 'My colour', type: 'select', options: [['#5f8a5b', 'Sage'], ['#d98c9a', 'Rose'], ['#8a8fc4', 'Lavender'], ['#d6a25e', 'Honey'], ['#6f9fb0', 'Sky']] },
      ]} />}
      {modal === 'password' && <FormModal title="Change password" onClose={() => setModal(null)}
        fields={[{ name: 'password', label: 'New password', type: 'password', required: true }, { name: 'again', label: 'Type it again', type: 'password', required: true }]}
        validate={(v) => (v.password.length < 10 ? 'Use at least 10 characters.' : v.password !== v.again ? 'Passwords do not match.' : undefined)}
        onSubmit={async (v) => { const { error } = await supabase.auth.updateUser({ password: v.password }); if (error) throw error }} />}
    </div>
  )
}
