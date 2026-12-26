/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const api = 'http://localhost:4100'

export default defineConfig({
  plugins: [react()],
  server: { port: 5100, proxy: { '/api': api, '/ws': { target: api, ws: true } } },
  test: { environment: 'jsdom', setupFiles: ['./src/test-setup.ts'] },
})
