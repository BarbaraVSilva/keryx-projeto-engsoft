import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json', 'lcov'],
      reportsDirectory: './coverage',
      include: [
        'src/services/**/*.ts',
        'src/utils/**/*.ts',
        'src/middlewares/**/*.ts',
      ],
      exclude: [
        'src/server.ts',
        'src/config/**',
        'src/scripts/**',
        'src/types/**',
        'src/repositories/**',
        'src/routes/**',
      ],
      all: false,
    },
  },
});
