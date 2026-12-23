import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { blouDevSyncPlugin } from '../scripts/blouDevSyncPlugin.mjs';

export default defineConfig({
  plugins: [react(), blouDevSyncPlugin()],
  server: {
    port: 5176,
    strictPort: true,
  },
});
