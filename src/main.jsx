import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import './mobile.css'
import { normalizeSuitePathForRouter, normalizeSuitePathOnHistoryNavigation } from './lib/suitePathMask.js'

normalizeSuitePathForRouter()
window.addEventListener('popstate', normalizeSuitePathOnHistoryNavigation)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
