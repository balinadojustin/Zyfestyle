/** Add a page: create a component and add one line here. It appears in the navigation automatically. */
import { lazy } from 'react'
import { BookOpen, CalendarDays, Heart, Home, Settings, Sprout, Wallet } from 'lucide-react'
const HomePage = lazy(() => import('./features/home/HomePage'))
const FinancePage = lazy(() => import('./features/finance/FinancePage'))
const LifestylePage = lazy(() => import('./features/lifestyle/LifestylePage'))
const SchedulePage = lazy(() => import('./features/schedule/SchedulePage'))
const AcademicsPage = lazy(() => import('./features/academics/AcademicsPage'))
const SpacePage = lazy(() => import('./features/space/SpacePage'))
const SettingsPage = lazy(() => import('./features/settings/SettingsPage'))

export const PAGES = [
  { path: '/', label: 'Home', icon: Home, component: HomePage },
  { path: '/finance', label: 'Finance', icon: Wallet, component: FinancePage },
  { path: '/lifestyle', label: 'Lifestyle', icon: Sprout, component: LifestylePage },
  { path: '/schedule', label: 'Schedule', icon: CalendarDays, component: SchedulePage },
  { path: '/academics', label: 'Academics', icon: BookOpen, component: AcademicsPage },
  { path: '/space', label: 'Our Space', icon: Heart, component: SpacePage },
  { path: '/settings', label: 'Settings', icon: Settings, component: SettingsPage },
]
