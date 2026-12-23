/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { blouDevSyncPlugin } from '../scripts/blouDevSyncPlugin.mjs';

export default defineConfig({
  plugins: [react(), blouDevSyncPlugin()],
  server: {
    port: 5177,
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    setupFiles: '../landing/src/test/setup.ts',
    globals: true,
  },
});
