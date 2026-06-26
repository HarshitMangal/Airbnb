import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/listings': {
        target: 'http://localhost:7560',
        changeOrigin: true,
      },
      '/signup': {
        target: 'http://localhost:7560',
        changeOrigin: true,
      },
      '/login': {
        target: 'http://localhost:7560',
        changeOrigin: true,
      },
      '/logout': {
        target: 'http://localhost:7560',
        changeOrigin: true,
      },
      '/current-user': {
        target: 'http://localhost:7560',
        changeOrigin: true,
      },
      '/wishlist': {
        target: 'http://localhost:7560',
        changeOrigin: true,
      },
      '/bookings': {
        target: 'http://localhost:7560',
        changeOrigin: true,
      },
      '/profile': {
        target: 'http://localhost:7560',
        changeOrigin: true,
      },
      '/chats': {
        target: 'http://localhost:7560',
        changeOrigin: true,
      },
      '/messages': {
        target: 'http://localhost:7560',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:7560',
        ws: true,
        changeOrigin: true,
      },
    }
  }
})
