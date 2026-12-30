import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// Behind Cloudflare's sign-in the app needs no password of its own: there this is Open.jsx.
// Everywhere else it is Gate.jsx. vite.config.js picks.
import Start from '#start'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Start />
  </StrictMode>,
)
