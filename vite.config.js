import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The page asks for its first picture and the extra words while its code is still on the way.
// src/lib/early.js hands them over.
const EARLY = ['/art/gta-04.webp', '/extra/shelf.json']
const askEarly = {
  name: 'ask-early',
  transformIndexHtml: () => [{
    tag: 'script',
    injectTo: 'head-prepend',
    children: `window.early={};${JSON.stringify(EARLY)}.forEach(function(u){(early[u]=fetch(u,/json$/.test(u)?{cache:'no-cache'}:{})).catch(function(){})})`,
  }],
}

export default defineConfig({ plugins: [react(), askEarly] })
