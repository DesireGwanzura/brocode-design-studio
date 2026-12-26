import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CallProvider, SessionProvider, ToastProvider } from '@kasi/ui'
import '@kasi/ui/ui.css'
import './app.css'
import { App } from './App.tsx'
import { applyTheme, storedTheme } from './lib.ts'

applyTheme(storedTheme())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SessionProvider>
      <ToastProvider>
        <CallProvider>
          <App />
        </CallProvider>
      </ToastProvider>
    </SessionProvider>
  </StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(() => undefined)
  })
}
