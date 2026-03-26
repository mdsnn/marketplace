import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/sellers':  'http://localhost:8006',
      '/products': 'http://localhost:8006',
      '/orders':   'http://localhost:8006',
      '/payouts':  'http://localhost:8006',
      '/stats':    'http://localhost:8006',
      '/demo':     'http://localhost:8006',
    },
  },
});
