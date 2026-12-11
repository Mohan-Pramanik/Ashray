import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// In development the Vite server proxies /api and /Image to the Express backend,
// so the session cookie stays same-origin and no CORS setup is needed.
const BACKEND = process.env.VITE_BACKEND_URL || 'http://localhost:3004';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: BACKEND, changeOrigin: true },
      '/Image': { target: BACKEND, changeOrigin: true },
    },
  },
});
