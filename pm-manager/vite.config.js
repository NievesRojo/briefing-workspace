import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        // Disable response buffering so SSE events flow through immediately
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            if (req.url === '/api/events') {
              proxyReq.setHeader('Accept', 'text/event-stream');
            }
          });
        },
      },
    },
  },
})
