import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Installable app + offline support. Passphrases are generated on the
    // device, so the whole app works offline except the AI mnemonic.
    VitePWA({
      // A new deploy's service worker takes over in the background; the open
      // page keeps running and the next launch gets the new version, so
      // nobody loses the words on screen to a surprise reload. That holds
      // because registration is the generated registerSW.js, which only
      // registers the worker: don't import virtual:pwa-register, whose
      // autoUpdate helper reloads open pages when the new worker takes over.
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "apple-touch-icon.png"],
      manifest: {
        name: "Next Passphrase",
        short_name: "Passphrase",
        description:
          "Generate a long, random passphrase that is easy to remember, with an optional AI-written mnemonic.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        // Light tokens (src/styles/tokens.css): the splash screen and title
        // bar before the page's own theme-color meta takes over
        theme_color: "#eef0f5",
        background_color: "#eef0f5",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            // The die sits inside the safe zone, so the same art masks well
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        // Client-side routes (/about, 404s) load the app shell offline
        navigateFallback: "/index.html",
        // Never answer API calls from the cache: the mnemonic must come from
        // the server, and offline it should fail with the network message
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
