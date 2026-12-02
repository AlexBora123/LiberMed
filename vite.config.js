
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'index.html'),
        despre: resolve(process.cwd(), 'despre/index.html'),
        cartiFacultati: resolve(process.cwd(), 'carti-facultati/index.html'),
      },
    },
  },
})
