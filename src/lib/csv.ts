/** Opens cleanly in Excel. Cells starting with = + - @ are neutralised so they can't run as formulas. */
export function toCsv(rows: Record<string, unknown>[]) {
  if (!rows.length) return ''
  const cell = (v: unknown) => {
    let s = v == null ? '' : String(v)
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`
    return `"${s.replace(/"/g, '""')}"`
  }
  const head = Object.keys(rows[0])
  return [head.map(cell).join(','), ...rows.map((r) => head.map((h) => cell(r[h])).join(','))].join('\r\n')
}
export function download(name: string, content: string, type = 'text/csv') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([type === 'text/csv' ? '\ufeff' + content : content], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
