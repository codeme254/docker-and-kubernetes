import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  // for docker
  server: {
    host: true, // listen on 0.0.0.0, needed inside a container
    port: 5173,
    watch: {
      usePolling: true, // only if hot reload doesn't work on Windows
    },
  },
})
