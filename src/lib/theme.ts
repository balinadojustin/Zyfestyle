/** Light / dark / system and accent colour, remembered on each device. */
import { useEffect, useState } from 'react'

export type Mode = 'system' | 'light' | 'dark'
export const ACCENTS = { forest: 'Forest', sage: 'Sage', blush: 'Blush' }
const get = (k: string, d: string) => { try { return localStorage.getItem(k) ?? d } catch { return d } }
const put = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } }
const systemDark = () => matchMedia('(prefers-color-scheme: dark)').matches

export function useTheme() {
  const read = () => ({
    mode: get('zy-theme', 'system') as Mode,
    accent: get('zy-accent', 'forest'),
    dark: document.documentElement.classList.contains('dark'),
  })
  const [state, set] = useState(read)
  useEffect(() => {
    const sync = () => set(read())
    addEventListener('zy-theme', sync)
    return () => removeEventListener('zy-theme', sync)
  }, [])
  const apply = (mode: Mode, accent: string) => {
    put('zy-theme', mode); put('zy-accent', accent)
    document.documentElement.classList.toggle('dark', mode === 'dark' || (mode === 'system' && systemDark()))
    document.documentElement.dataset.accent = accent
    dispatchEvent(new Event('zy-theme'))
  }
  return {
    ...state,
    setMode: (m: Mode) => apply(m, state.accent),
    setAccent: (a: string) => apply(state.mode, a),
    toggle: () => apply(state.dark ? 'light' : 'dark', state.accent),
  }
}
