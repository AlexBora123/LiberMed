import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        despre: resolve(__dirname, 'despre/index.html'),
        cartiFacultati: resolve(__dirname, 'carti-facultati/index.html'),
        craiova2026: resolve(__dirname, 'carti-facultati/craiova-2026/index.html'),
        craiova2026cap1: resolve(__dirname, 'carti-facultati/craiova-2026/capitolul-1/index.html'),
      },
    },
  },
})
