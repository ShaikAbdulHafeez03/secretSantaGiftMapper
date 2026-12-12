import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import posthog from 'posthog-js'
import './index.css'
import App from './App.jsx'

const POSTHOG_KEY = 'phc_zKeVKiZxcVY7EqdFSRWzEk87iLLyN3YdoKDqVWz6iM8N'
const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname)

if (!isLocal) {
  posthog.init(POSTHOG_KEY, {
    api_host: 'https://us.i.posthog.com',
    person_profiles: 'identified_only',
    capture_pageview: 'history_change',
    capture_pageleave: true,
    respect_dnt: true,
  })
  posthog.register({ product: 'santaswap' })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
