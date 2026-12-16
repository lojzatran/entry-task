import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: ['babel-plugin-react-compiler'],
      },
    }),
  ],
  server: {
    // Same origin for the browser, so the session cookie needs no CORS. The object form on
    // purpose: Vite's string shorthand turns on changeOrigin, which rewrites Host, and the backend
    // refuses sign-in when Origin does not match Host.
    proxy: {
      '/api': {target: 'http://localhost:8000'},
    },
  },
  build: {
    outDir: 'build',
  },
});
