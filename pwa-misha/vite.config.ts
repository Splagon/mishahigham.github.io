import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: "Misha Higham's Portfolio",
        short_name: 'Misha Higham',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        description: "Misha Higham's Portfolio Page",
        background_color: '#060c10',
        theme_color: '#060c10',
        icons: [
          {
            src: 'assets/icons/icon192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'assets/icons/icon512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        globPatterns: ['**/*.{html,js,css,ico,png,jpg,jpeg,avif,gif,svg,webp,txt,woff2,ttf}'],
        globIgnores: ['assets/icons/**', 'assets/{BS_WC,KDB,PF,RC,SKA}-*.png'],
        navigateFallback: '/index.html',
        runtimeCaching: [{
          urlPattern: /^https:\/\/spacecatalog\.org\/api\/v1\/visible\?/,
          handler: 'NetworkFirst',
          options: { cacheName: 'manchester-sky', networkTimeoutSeconds: 2, matchOptions: { ignoreSearch: true }, expiration: { maxEntries: 1, maxAgeSeconds: 604800 }, cacheableResponse: { statuses: [200] } },
        }, {
          urlPattern: /^https:\/\/spacecatalog\.org\/api\/v1\/objects\?category=galaxy(?:&|$)/,
          handler: 'NetworkFirst',
          options: { cacheName: 'manchester-galaxies', networkTimeoutSeconds: 2, matchOptions: { ignoreSearch: true }, expiration: { maxEntries: 1, maxAgeSeconds: 604800 }, cacheableResponse: { statuses: [200] } },
        }, {
          urlPattern: /\/assets\/(?:BS_WC|KDB|PF|RC|SKA)-[^/]+\.png$/,
          handler: 'CacheFirst',
          options: { cacheName: 'art-gallery-images', expiration: { maxEntries: 5, maxAgeSeconds: 31536000 }, cacheableResponse: { statuses: [200] } },
        }],
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
  },
  resolve: {
    alias: {
      '@assets': path.resolve(__dirname, 'src/assets'),
      '@pages': path.resolve(__dirname, 'src/pages'),
      '@utils': path.resolve(__dirname, 'src/utils'),
    },
  },
})
