import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The signed-in copy asks for its first picture and the extra words while its code is still on the way.
// src/lib/early.js hands them over. The copy with a password fetches nothing before the lock opens.
const EARLY = ['/art/gta-04.webp', '/extra/shelf.json']
const askEarly = {
  name: 'ask-early',
  transformIndexHtml: () => [{
    tag: 'script',
    injectTo: 'head-prepend',
    children: `window.early={};${JSON.stringify(EARLY)}.forEach(function(u){(early[u]=fetch(u,/json$/.test(u)?{cache:'no-cache'}:{})).catch(function(){})})`,
  }],
}

export default defineConfig(({ mode }) => {
  const signedIn = mode === 'cloudflare'
  return {
    // GitHub Pages serves it from /evan-game-genie/. `--mode cloudflare` is the copy behind Cloudflare's
    // sign-in: it sits at the top of its own address and leaves the app's password out (src/main.jsx).
    base: signedIn ? '/' : '/evan-game-genie/',
    resolve: { alias: { '#start': fileURLToPath(new URL(`./src/components/${signedIn ? 'Open' : 'Gate'}.jsx`, import.meta.url)) } },
    plugins: [react(), signedIn && askEarly],
  }
})
