import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: process.env.VITE_BASE_URL || '/',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    chunkSizeWarningLimit: 3000,
  },
  server: {
    proxy: {
      '/auth': {
        target: 'https://api.arabianpay.net',
        changeOrigin: true,
        secure: false,
      },
      '/apflex': {
        target: 'https://api.arabianpay.net',
        changeOrigin: true,
        secure: false,
      },
      '/user': {
        target: 'https://api.arabianpay.net',
        changeOrigin: true,
        secure: false,
      },
      '/kcy': {
        target: 'https://api.arabianpay.net',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
