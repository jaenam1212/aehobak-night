import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: '애호박 나이트',
        short_name: '애호박나이트',
        description: '전국 전설 호박나이트의 애호박 버전 — 3D 클럽 체험',
        theme_color: '#0a1a12',
        background_color: '#06100b',
        display: 'standalone',
        orientation: 'any',
        lang: 'ko',
        start_url: '/',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
})
