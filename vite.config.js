import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  // GitHub Pages serves it from /evan-game-genie/. `--mode cloudflare` is the copy behind Cloudflare's
  // sign-in: it sits at the top of its own address and leaves the app's password out (src/main.jsx).
  base: mode === 'cloudflare' ? '/' : '/evan-game-genie/',
  plugins: [react()],
}))
