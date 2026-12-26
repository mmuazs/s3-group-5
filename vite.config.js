import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // ── PWA app shell · owner 2410813 ──
    VitePWA({
      registerType: 'autoUpdate', // a new deploy replaces the old service worker by itself
      manifest: {
        name: 'CampusEats · s3-group-5',
        short_name: 'CampusEats',
        start_url: '/',
        display: 'standalone', // opens like an app, without the browser bar
        theme_color: '#00685e',
        background_color: '#f7f8fa',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        navigateFallback: '/index.html', // app shell for every route
        runtimeCaching: [
          // Each member adds their own block here by pull request, starting with:
          // ── Feature: <name> · owner <matric> ──

          // ── Feature: Favourites · owner 2410813 ──
          // Favourites come from Firestore as a live stream, not as files, so there is
          // nothing useful for Workbox to store. The offline copy is Firestore's own
          // cache (persistentLocalCache in src/firebase.js).
          {
            urlPattern: ({ url }) => url.hostname === 'firestore.googleapis.com',
            handler: 'NetworkOnly',
          },
           // ── Feature: Queue estimator · owner 2410463 ──
        // My fixed numbers file. Show the saved copy at once, update it in the background.
        {
          urlPattern: ({ url }) => url.pathname === '/data/queue-estimator.json',
          handler: 'StaleWhileRevalidate',
          options: { cacheName: 'queue-estimator-data' },
        },
        ],
      },
    }),
  ],
})
