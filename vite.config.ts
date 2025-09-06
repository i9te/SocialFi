import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  // Your existing plugins configuration
  plugins: [react()],

  // Your existing resolve alias configuration
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
    },
  },

  // Your existing root directory configuration
  root: path.resolve(import.meta.dirname, 'client'),

  // Your existing build configuration
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist/public'),
    emptyOutDir: true,
  },

  // This is the missing server configuration block.
  // It is required to make the dev server accessible on the network.
  server: {
    // '0.0.0.0' makes the server listen on all available network interfaces.
    host: '0.0.0.0', 
    port: 5173,
    // Ensures Vite will fail if the port is already in use.
    strictPort: true,
  },
})
