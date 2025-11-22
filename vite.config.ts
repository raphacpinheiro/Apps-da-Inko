import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Base './' é crucial para hospedagem estática em subdiretórios (ex: github pages)
  base: './', 
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  }
})