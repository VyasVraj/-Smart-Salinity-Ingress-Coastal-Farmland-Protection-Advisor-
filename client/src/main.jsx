import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App.jsx'
import './index.css'
import { initOfflineQueueSync } from './utils/offlineQueue.js'

initOfflineQueueSync()

if (import.meta.env.VITE_SENTRY_DSN) {
  const sentryPkg = '@sentry/react'
  import(/* @vite-ignore */ sentryPkg).then((Sentry) => {
    Sentry.init({
      dsn: import.meta.env.VITE_SENTRY_DSN,
      beforeSend(event) {
        if (event.user) { delete event.user.email; delete event.user.ip_address }
        return event
      },
    })
  }).catch(() => {})
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>
)
