import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // ── PWA app shell · owner 2410813 ──
    VitePWA({
      registerType: "autoUpdate", // a new deploy replaces the old service worker by itself
      manifest: {
        name: "CampusEats · s3-group-5",
        short_name: "CampusEats",
        start_url: "/",
        display: "standalone", // opens like an app, without the browser bar
        theme_color: "#00685e",
        background_color: "#f7f8fa",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
      },
      workbox: {
        navigateFallback: "/index.html", // app shell for every route
        runtimeCaching: [
          // Each member adds their own block here by pull request, starting with:
          // ── Feature: <name> · owner <matric> ──

          // ── Feature: Promotions · owner 2418579 ──
          // Firestore promo reads use Firestore's persistentLocalCache rather than
          // Workbox file caching; keep this block alongside Favourites on merge.
          {
            urlPattern: ({ url }) =>
              url.hostname === "firestore.googleapis.com" &&
              url.pathname.includes("promos"),
            handler: "NetworkOnly",
          },

          // ── Feature: Favourites · owner 2410813 ──
          // Favourites come from Firestore as a live stream, not as files, so there is
          // nothing useful for Workbox to store. The offline copy is Firestore's own
          // cache (persistentLocalCache in src/firebase.js).
          {
            urlPattern: ({ url }) =>
              url.hostname === "firestore.googleapis.com",
            handler: "NetworkOnly",
          },

          // ── Feature: Queue estimator · owner 2410463 ──
          // My fixed numbers file. Show the saved copy at once, update it in the background.
          {
            urlPattern: ({ url }) => url.pathname === "/data/queue-estimator.json",
            handler: "StaleWhileRevalidate",
            options: { cacheName: "queue-estimator-data" },
          },

          // ── Feature: Ratings · owner 2414517 ──
          // Reviews live in Firestore (reviews/{orderId}) as a live stream, not as files,
          // so offline reads and queued writes rely on Firestore's persistentLocalCache
          // (src/firebase.js). Already covered by the firestore.googleapis.com NetworkOnly
          // rule above (Workbox matches the first rule, so no duplicate route is needed).

          // ── Feature: Allergen & halal info · owner 2415349 ──
          // Allergen data comes from Firestore, which has its own offline cache.
          // This route covers menu photos (the photoUrl field on the same menu items).
          {
            urlPattern: ({ request }) => request.destination === "image",
            handler: "CacheFirst",
            options: {
              cacheName: "allergen-menu-images",
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 }, // 30 days
              cacheableResponse: { statuses: [0, 200] }, // 0 = image from another site
            },
          },
        ],
      },
    }),
  ],
});