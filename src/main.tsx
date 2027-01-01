import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { registerSW } from 'virtual:pwa-register'
import '@fontsource/nunito/latin-400.css'
import '@fontsource/nunito/latin-600.css'
import '@fontsource/nunito/latin-700.css'
import '@fontsource/fraunces/latin-600.css'
import App from './App'
import { AuthProvider } from './lib/auth'
import { ToastProvider } from './components/ui'
import './styles/theme.css'

registerSW({ immediate: true })
createRoot(document.getElementById('root')!).render(
  <StrictMode><HashRouter><ToastProvider><AuthProvider><App /></AuthProvider></ToastProvider></HashRouter></StrictMode>,
)
