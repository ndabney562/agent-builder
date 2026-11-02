import react from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts?(x)', 'behavior/**/*.test.ts'],
    exclude: [...configDefaults.exclude, 'tests/build.test.ts'],
    setupFiles: ['tests/setup.ts'],
  },
})
