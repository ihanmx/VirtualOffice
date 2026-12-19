import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    // The room tests start a real server on a free port.
    testTimeout: 15_000,
  },
})
