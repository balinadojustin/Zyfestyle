/** Event reminders. They only fire while Zyfestyle is open (a tab or the installed app). */
import { useEffect, useRef } from 'react'
import { useData } from './data'
import { useToast } from '../components/ui'
import { occurrences } from './recurrence'
import { addDays, fmtClock, fmtDate } from './dates'

export function useReminders() {
  const { data, userId } = useData()
  const toast = useToast()
  const seen = useRef(new Set<string>())
  useEffect(() => {
    const check = () => {
      const now = Date.now()
      for (const o of occurrences(data.events, new Date(), addDays(new Date(), 8))) {
        if (o.reminder_minutes == null || (o.assignee && o.assignee !== userId)) continue
        const start = new Date(`${o.date}T${o.start_time ?? '09:00'}`).getTime()
        const key = `${o.id}-${o.date}`
        if (now >= start - o.reminder_minutes * 60000 && now <= start && !seen.current.has(key)) {
          seen.current.add(key)
          const msg = `Reminder: ${o.title} · ${fmtDate(o.date)} ${fmtClock(o.start_time)}`
          toast(msg)
          try { if (window.Notification?.permission === 'granted') new Notification('Zyfestyle', { body: msg, icon: 'icon-192.png' }) } catch { /* mobile browsers may refuse */ }
        }
      }
    }
    check()
    const h = setInterval(check, 30000)
    return () => clearInterval(h)
  }, [data.events, userId, toast])
}
