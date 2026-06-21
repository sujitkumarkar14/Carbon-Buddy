import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@shared': path.resolve(__dirname, './shared'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'html'],
      include: ['src/lib/**/*.ts', 'shared/**/*.ts', 'src/stores/**/*.ts'],
      exclude: [
        '**/*.d.ts',
        'src/lib/firebase/client.ts',
        'src/lib/firebase/auth.ts',
        'src/lib/firebase/authEmail.ts',
        'src/lib/firebase/authGoogle.ts',
        'src/lib/firebase/authSync.ts',
        'src/lib/firebase/callable.ts',
        'src/lib/firebase/storage.ts',
        'src/lib/google/adapters/**',
        'src/lib/demo/**',
        'src/lib/logging/**',
        'src/lib/google/placesClient.ts',
        'src/lib/google/mapsLoader.ts',
      ],
      thresholds: {
        statements: 70,
        branches: 65,
        functions: 70,
        lines: 70,
      },
    },
  },
});
