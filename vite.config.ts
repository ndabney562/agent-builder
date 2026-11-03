import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { APP_NAME } from './src/core/constants.ts'

const THEME_COLOR = '#2f7d62'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png', 'fallback/*.svg', 'howto/*.png'],
      manifest: {
        name: APP_NAME,
        short_name: APP_NAME,
        description: 'Hatch a creature and turn it into your own ChatGPT helper.',
        theme_color: THEME_COLOR,
        background_color: '#fffaf2',
        display: 'standalone',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
