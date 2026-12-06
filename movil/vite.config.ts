import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// El puerto 8100 es el que usa Ionic por costumbre; el servicio lo tiene en ORIGENES_PERMITIDOS.
export default defineConfig({
  plugins: [react()],
  server: { port: 8100, strictPort: true },
})
