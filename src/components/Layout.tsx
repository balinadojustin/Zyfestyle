import { useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun } from 'lucide-react'
import { PAGES } from '../pages'
import { APP } from '../config/app'
import { Clover } from './Clover'
import { Modal } from './ui'
import { useTheme } from '../lib/theme'
import { useReminders } from '../lib/reminders'

const link = (active: boolean) => `flex items-center gap-3 rounded-2xl px-3 py-2.5 font-bold ${active ? 'bg-soft text-ink' : 'text-muted hover:bg-soft/60'}`

export function Layout({ children }: { children: ReactNode }) {
  const { dark, toggle } = useTheme()
  const [more, setMore] = useState(false)
  const { pathname } = useLocation()
  useReminders()
  const primary = PAGES.slice(0, 4), rest = PAGES.slice(4)
  const themeButton = <button className="icon-btn" onClick={toggle} aria-label="Toggle dark mode">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
  return (
    <div className="md:flex">
      <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col border-r border-line bg-card p-4 md:flex">
        <div className="mb-6 flex items-center gap-2"><Clover size={34} /><span className="font-display text-xl">{APP.name}</span></div>
        <nav className="flex flex-1 flex-col gap-1">
          {PAGES.map((p) => <NavLink key={p.path} to={p.path} end className={({ isActive }) => link(isActive)}><p.icon size={20} />{p.label}</NavLink>)}
        </nav>
        <div className="flex items-center justify-between"><span className="text-xs text-muted">{APP.tagline}</span>{themeButton}</div>
      </aside>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-card/95 px-4 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] backdrop-blur md:hidden">
        <span className="flex items-center gap-2 font-display text-lg"><Clover />{APP.name}</span>{themeButton}
      </header>
      <main className="mx-auto w-full min-w-0 max-w-5xl p-4 pb-28 md:p-8">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        {primary.map((p) => (
          <NavLink key={p.path} to={p.path} end className={({ isActive }) => `flex flex-col items-center py-2 text-[11px] font-bold ${isActive ? 'text-brand' : 'text-muted'}`}>
            <p.icon size={22} />{p.label}</NavLink>))}
        <button onClick={() => setMore(true)} className={`flex flex-col items-center py-2 text-[11px] font-bold ${rest.some((p) => p.path === pathname) ? 'text-brand' : 'text-muted'}`}>
          <Menu size={22} />More</button>
      </nav>
      {more && <Modal title="More" onClose={() => setMore(false)}>
        {rest.map((p) => <NavLink key={p.path} to={p.path} onClick={() => setMore(false)} className={({ isActive }) => link(isActive)}><p.icon size={20} />{p.label}</NavLink>)}
      </Modal>}
    </div>
  )
}
