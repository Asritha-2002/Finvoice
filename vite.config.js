import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    global: 'globalThis',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      buffer: 'buffer',
    },
  },
  optimizeDeps: {
    include: ['exceljs', 'buffer'],
  },
  server: {
    proxy: {
      '/api': {
        // Local backend is running on :5000 (see API startup logs / PORT env)
        target: 'http://localhost:5000',
        changeOrigin: true,
        // Excel + PDF + AI can exceed default proxy/socket timeouts
        timeout: 300000,
        proxyTimeout: 300000,
        // Large PDF blobs (~6MB+) must not be compressed by the proxy hop
        configure: (proxy) => {
          proxy.on('proxyRes', (proxyRes) => {
            if (proxyRes.headers['content-type']?.includes('application/pdf')) {
              delete proxyRes.headers['content-encoding'];
            }
          });
        },
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', '@reduxjs/toolkit', 'react-redux'],
          ui: ['@headlessui/react', '@heroicons/react', 'framer-motion', 'lucide-react'],
          utils: ['axios', 'clsx', 'tailwind-merge', 'jspdf', 'html2canvas']
        }
      }
    }
  }
})
