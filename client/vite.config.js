import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// In the Vite dev server, use relative URLs for the share/SEO tags; in production the
// Express server fills __GMSHELF_ORIGIN__ in per request (see server/index.js).
const devOrigin = {
  name: 'gmshelf-dev-origin',
  apply: 'serve',
  transformIndexHtml: (html) => html.replaceAll('__GMSHELF_ORIGIN__', ''),
};

export default defineConfig({
  plugins: [vue(), devOrigin],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
      '/media': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
      '/sitemap.xml': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
      '/robots.txt': {
        target: 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
