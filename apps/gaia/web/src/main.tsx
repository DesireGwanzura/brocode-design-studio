import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SessionProvider, ToastProvider } from '@kasi/ui'
import '@kasi/ui/ui.css'
import './app.css'
import { App } from './App.tsx'

document.documentElement.dataset.kTheme = 'dark'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <SessionProvider>
        <App />
      </SessionProvider>
    </ToastProvider>
  </StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => undefined)
  })
}
