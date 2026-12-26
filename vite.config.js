import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { staticSite } from './scripts/site.js'

export default defineConfig({
  plugins: [staticSite(), react()],
  build: { copyPublicDir: false },
})
