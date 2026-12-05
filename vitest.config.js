import { defineConfig } from 'vitest/config';

// packages/* have their own tests (node --test); keep them out of this run.
export default defineConfig({ test: { include: ['test/**/*.test.js'] } });
