import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: { enabled: true },
      manifest: {
        name: 'CyberVigil Security',
        short_name: 'CyberVigil',
        description: 'Advanced Threat Intelligence & Vulnerability Scanner',
        theme_color: '#030303',
        background_color: '#030303',
        display: 'standalone',
        icons: [
          {
            src: 'https://img.icons8.com/?size=192&id=12117&format=png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'https://img.icons8.com/?size=512&id=12117&format=png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],
  css: {
    postcss: './postcss.config.js',
  },
  server: {
    port: 3000,
  },
})
