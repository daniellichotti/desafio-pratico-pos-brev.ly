import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    // All spec files share the same test database.
    fileParallelism: false,
  },
})
