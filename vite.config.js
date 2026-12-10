import { existsSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  define: {
    __CECIL_PORTRAIT__: JSON.stringify(existsSync('public/coach/cecil-trimble-approved.webp') ? '/coach/cecil-trimble-approved.webp' : null),
  },
  build: { rollupOptions: { input: { main: "index.html", history: "history.html" } } },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['a1-suppliers-logo.png', 'coach/*.mp3', 'coach/*.webp'],
      workbox: { globPatterns: ['**/*.{js,wasm,css,html}', 'assets/foundation-*.webp'] },
      manifest: {
        name: 'A/1 Suppliers — YEP / Y.A.E.P. · Full App Preview',
        short_name: 'YEP Dev',
        description: 'A/1 Suppliers YEP / Y.A.E.P. tablet experience — Supplying the Tools. Supporting the Hustle.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#0F2460',
        theme_color: '#0F2460',
        icons: [
          { src: '/a1-suppliers-logo.png', sizes: '500x500', type: 'image/png', purpose: 'any' },
          { src: '/a1-suppliers-logo.png', sizes: '500x500', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  server: {
    port: 5176,
    strictPort: false,
  },
});
