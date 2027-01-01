/** One form for the whole app: describe the fields and it handles inputs, validation, photos and errors. */
import { useState, type FormEvent } from 'react'
import { Modal, useToast } from './ui'
import { useData } from '../lib/data'
import { removePhoto, uploadPhoto } from '../lib/storage'
import { toLocalInput } from '../lib/dates'
import type { Row, TableName } from '../lib/types'

export type Field = {
  name: string
  label: string
  type?: 'text' | 'textarea' | 'number' | 'date' | 'time' | 'datetime' | 'select' | 'person' | 'checkbox' | 'photo' | 'password'
  options?: (string | [string, string])[]
  required?: boolean
  default?: unknown
  min?: number
  max?: number
  step?: string
  suggestions?: string[]
  allowBoth?: boolean // person picker: offer "Both of us" (stored as null)
}
type Props = {
  title: string
  fields: Field[]
  table?: TableName
  row?: Row | null
  extra?: Record<string, unknown>
  /** Use instead of `table` for custom saving. */
  onSubmit?: (values: Record<string, any>) => Promise<unknown>
  /** Return a message to block saving. */
  validate?: (values: Record<string, any>) => string | undefined
  onClose: () => void
}

export function FormModal({ title, fields, table, row, extra, onSubmit, validate, onClose }: Props) {
  const { save, people, userId } = useData()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [file, setFile] = useState<Record<string, File | undefined>>({})
  const [values, setValues] = useState<Record<string, any>>(() => Object.fromEntries(fields.map((f) => {
    let v: any = row ? row[f.name] : f.default
    if (v === undefined && f.type === 'person') v = userId
    if (v === undefined && f.type === 'datetime') v = new Date().toISOString()
    if (v === undefined && f.type === 'select') v = Array.isArray(f.options?.[0]) ? f.options![0][0] : f.options?.[0]
    if (f.type === 'datetime') v = v ? toLocalInput(v) : ''
    if (f.type === 'time' && v) v = v.slice(0, 5)
    if (f.type === 'checkbox') return [f.name, Boolean(v)]
    return [f.name, v ?? '']
  })))
  const set = (k: string, v: unknown) => setValues((s) => ({ ...s, [k]: v }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    for (const f of fields) if (f.required && f.type !== 'checkbox' && !String(values[f.name]).trim() && !file[f.name])
      return setError(`${f.label} is required.`)
    const out: Record<string, any> = {}
    for (const f of fields) {
      let v = values[f.name]
      if (typeof v === 'string' && f.type !== 'password') v = v.trim()
      if (v === '') v = null
      else if (f.type === 'number') v = Number(v)
      else if (f.type === 'datetime') v = new Date(v).toISOString()
      out[f.name] = v
    }
    const problem = validate?.(out)
    if (problem) return setError(problem)
    setBusy(true)
    const uploaded: string[] = []
    try {
      for (const f of fields) if (f.type === 'photo' && file[f.name]) { out[f.name] = await uploadPhoto(file[f.name]!); uploaded.push(out[f.name]) }
      // Omit empty optional values on insert so database defaults apply.
      const payload = { ...extra, ...(row ? out : Object.fromEntries(Object.entries(out).filter(([, v]) => v !== null))) }
      if (onSubmit) await onSubmit(payload)
      else await save(table!, payload, row?.id)
      toast('Saved')
      onClose()
    } catch (err: any) {
      await Promise.all(uploaded.map(removePhoto))
      setError(err.message || 'Could not save.')
      setBusy(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} className="grid grid-cols-2 gap-3" noValidate>
        {fields.map((f) => {
          const id = `f-${f.name}`
          const wide = !['number', 'date', 'time', 'select', 'person'].includes(f.type ?? 'text')
          const common = { id, name: f.name, className: 'input', value: values[f.name], onChange: (e: any) => set(f.name, e.target.value) }
          const opts = f.type === 'person'
            ? [...people.map((p) => [p.id, p.display_name]), ...(f.allowBoth ? [['', 'Both of us']] : [])]
            : (f.options ?? []).map((o) => (Array.isArray(o) ? o : [o, o]))
          if (f.type === 'checkbox') return (
            <label key={f.name} className="col-span-2 flex items-center gap-2 text-sm font-bold">
              <input type="checkbox" className="h-5 w-5 accent-current text-brand" checked={values[f.name]} onChange={(e) => set(f.name, e.target.checked)} />{f.label}
            </label>)
          return (
            <div key={f.name} className={wide ? 'col-span-2' : 'col-span-2 min-[380px]:col-span-1'}>
              <label htmlFor={id} className="mb-1 block text-xs font-bold text-muted">{f.label}{f.required && ' *'}</label>
              {f.type === 'textarea' ? <textarea {...common} rows={3} maxLength={f.max ?? 1000} />
                : f.type === 'select' || f.type === 'person' ? <select {...common}>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                : f.type === 'photo' ? <>
                    <input id={id} type="file" accept="image/*" className="input text-sm" onChange={(e) => setFile((s) => ({ ...s, [f.name]: e.target.files?.[0] }))} />
                    {values[f.name] && <button type="button" className="mt-1 text-xs text-danger underline" onClick={() => set(f.name, '')}>Remove current photo</button>}
                  </>
                : <>
                    <input {...common} type={f.type === 'datetime' ? 'datetime-local' : f.type ?? 'text'} min={f.min} max={f.type === 'number' ? f.max : undefined}
                      maxLength={f.max ?? 200} step={f.step ?? (f.type === 'number' ? '0.01' : undefined)} inputMode={f.type === 'number' ? 'decimal' : undefined}
                      list={f.suggestions ? `${id}-list` : undefined} />
                    {f.suggestions && <datalist id={`${id}-list`}>{f.suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
                  </>}
            </div>)
        })}
        {error && <p role="alert" className="col-span-2 text-sm font-bold text-danger">{error}</p>}
        <button className="btn col-span-2" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </form>
    </Modal>
  )
}
