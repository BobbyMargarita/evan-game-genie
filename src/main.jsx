import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

// Behind Cloudflare's sign-in the app needs no password of its own. Everywhere else it does.
const start = import.meta.env.MODE === 'cloudflare'
  ? import('./components/Open.jsx')
  : import('./components/Gate.jsx')

start.then(({ default: Start }) => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <Start />
    </StrictMode>,
  )
})
