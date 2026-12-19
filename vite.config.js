import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// Duas páginas: "/" (site institucional) e "/app/" (sistema com login)
export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: { site: resolve(__dirname, 'index.html'), planos: resolve(__dirname, 'planos/index.html'), contratar: resolve(__dirname, 'contratar/index.html'), app: resolve(__dirname, 'app/index.html') } } },
})
