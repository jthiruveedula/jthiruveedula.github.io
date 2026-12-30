import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// @ts-expect-error plain JavaScript module without type declarations
import { assembleHome } from './scripts/assemble-home.mjs'

// GitHub Pages user site (jthiruveedula.github.io) serves from the domain root,
// and the Deploy workflow uploads ./out — keep base '/' and outDir 'out'.
export default defineConfig({
  plugins: [assembleHome(), react(), tailwindcss()],
  base: '/',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    outDir: 'out',
    emptyOutDir: true,
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
    rolldownOptions: {
      // Two static pages served from one build: the main portfolio, and the
      // scroll-driven career journey at /journey/. Each gets its own JS/CSS
      // entry, so `three` (imported only from src/journey/City.ts) never
      // reaches the main page's bundle graph.
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        journey: fileURLToPath(new URL('./journey/index.html', import.meta.url)),
      },
      output: {
        // Vendor chunks. `three` is only reached through a dynamic import (the
        // /journey/ skyline), so it must stay out of the main entry.
        codeSplitting: {
          groups: [
            { name: 'gsap', test: /node_modules[\\/](gsap|@gsap)[\\/]/ },
            { name: 'three', test: /node_modules[\\/]three[\\/]/ },
          ],
        },
      },
    },
  },
})
