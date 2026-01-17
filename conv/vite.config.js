import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  server: {
    port: 3000,
    allowedHosts: [
      '.ngrok-free.app',
      '.ngrok.io',
      'localhost'
    ],
    proxy: {
      // Proxy PHP files and AJAX requests to XAMPP
      '/ajax': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/admin/categories.php': {
        target: 'http://localhost/local_carpets/api',
        changeOrigin: true,
        secure: false
      },
      '/admin/products.php': {
        target: 'http://localhost/local_carpets/api',
        changeOrigin: true,
        secure: false
      },
      '/admin/orders.php': {
        target: 'http://localhost/local_carpets/api',
        changeOrigin: true,
        secure: false
      },
      '/admin/users.php': {
        target: 'http://localhost/local_carpets/api',
        changeOrigin: true,
        secure: false
      },
      '/admin/messages.php': {
        target: 'http://localhost/local_carpets/api',
        changeOrigin: true,
        secure: false
      },
      '/admin/stats.php': {
        target: 'http://localhost/local_carpets/api',
        changeOrigin: true,
        secure: false
      },
      '/assets': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/test-api.php': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/get-product.php': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/get-cart-items.php': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/get-home-data.php': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/serve-media.php': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/get-products-list.php': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/ajax/login-json.php': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/api': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/ajax/register-json.php': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/ajax/get-google-url.php': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/check-auth.php': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/login.php': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/logout.php': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/admin/generate-review-token.php': {
        target: 'http://localhost/local_carpets/api',
        changeOrigin: true,
        secure: false
      },
      '/api/submit-review.php': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/api/get-product-reviews.php': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      },
      '/uploads': {
        target: 'http://localhost/local_carpets',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true
  }
})
