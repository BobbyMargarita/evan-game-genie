import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { loadExtra } from './lib/extra'
import { keepFresh } from './lib/fresh'

// Words from extra/ join the wheel when they arrive. The wheel does not wait for them.
const extra = loadExtra()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App extra={extra} />
  </StrictMode>,
)
keepFresh()
