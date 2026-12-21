import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Caminhos relativos funcionam em qualquer subpasta do GitHub Pages
  // (ex.: https://usuario.github.io/nome-do-repositorio/).
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    // Encaminha chamadas /api para o servidor mock do instgame (instgame serve).
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
      },
    },
  },
})
