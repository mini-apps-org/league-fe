import { fileURLToPath } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import svgr from 'vite-plugin-svgr';

// The style guide's dev server (make ui). Serves ui.html at /; pnpm build uses vite.config.ts and
// index.html only, so none of this ships.
const serveStyleGuideAtRoot = (): Plugin => {
  return {
    name: 'serve-style-guide-at-root',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/' || req.url === '/index.html') {
          req.url = '/ui.html';
        }
        next();
      });
    },
  };
};

export default defineConfig({
  plugins: [serveStyleGuideAtRoot(), react(), tailwindcss(), svgr()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  publicDir: false,
  server: {
    port: 5175,
    strictPort: true,
  },
});
