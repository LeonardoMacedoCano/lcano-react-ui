import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: false,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    clearMocks: true,
    coverage: {
      provider: 'v8',
      all: true,
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/index.ts', 'src/**/*.d.ts', 'src/**/*.test.{ts,tsx}', 'src/test/**', 'src/styles/theme.types.ts', 'src/types/{Tema,PagedResponse,VariantColor,FieldValue}.ts'],
      reporter: ['text'],
      thresholds: { lines: 98, statements: 98, functions: 98, branches: 95 },
    },
  },
});
