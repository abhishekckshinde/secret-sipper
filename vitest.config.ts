import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['tests/**/*.spec.{ts,tsx}'],
    setupFiles: ['tests/support/setup.ts'],
    css: false,
  },
});
