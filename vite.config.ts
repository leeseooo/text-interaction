/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // dist를 어떤 서브패스에서 서빙해도 깨지지 않도록 상대 경로로 빌드한다.
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/lib/setupTests.ts'],
    css: true,
    globals: true,
  },
})
