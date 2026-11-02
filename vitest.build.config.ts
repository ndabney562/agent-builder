import { defineConfig } from 'vitest/config'

// Runs the production build, so it is kept out of the fast `npm run test` run.
export default defineConfig({
  test: { environment: 'node', include: ['tests/build.test.ts'] },
})
