import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['lib/**/*.vitest.ts'],
    environment: 'node',
  },
});
