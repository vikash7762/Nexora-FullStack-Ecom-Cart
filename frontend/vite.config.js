// frontend/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // CRITICAL: ADD THE SERVER BLOCK WITH PROXY CONFIGURATION HERE
  server: {
    proxy: {
      '/api': { // All requests starting with /api
        target: 'http://localhost:5000', // Forward to your Express backend
        changeOrigin: true,
        secure: false,
      },
    },
  },
});