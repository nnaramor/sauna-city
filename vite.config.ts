import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';
import { execSync } from 'node:child_process';

let build = 'dev';
try {
  build = (process.env.GITHUB_SHA ?? execSync('git rev-parse HEAD').toString()).trim().slice(0, 7);
} catch {
  /* not a git checkout */
}

// Served from https://<user>.github.io/sauna-city/
const base = process.env.BASE_PATH ?? '/sauna-city/';

export default defineConfig({
  base,
  define: { __BUILD__: JSON.stringify(build) },
  build: { target: 'es2022', chunkSizeWarningLimit: 1200 },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Sauna City',
        short_name: 'Sauna City',
        description: 'Outlast your opponent in a sauna showdown.',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#1a0f0a',
        theme_color: '#1a0f0a',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,json,webmanifest}'],
        globIgnores: ['splash/**'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        navigateFallback: 'index.html',
        // A new version takes over as soon as it has installed, instead of waiting until every
        // copy of the app is closed (an iPhone home-screen app is rarely fully closed).
        skipWaiting: true,
        clientsClaim: true,
        // Only Vite's own hashed bundles are safe to cache forever. The art lives under assets/ too
        // (manifest.json, characters/*.svg) with stable names, so those need real revisions or a
        // phone keeps an old manifest after an update ("manifest: no character ...").
        dontCacheBustURLsMatching: /-[A-Za-z0-9_-]{8}\.(js|css)$/,
      },
    }),
  ],
  test: {
    include: ['tests/**/*.test.ts'],
    // The balance tests play hundreds of bouts; CI runners are ~3x slower than a dev machine.
    testTimeout: 20000,
  },
});
