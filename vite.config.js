import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// /admin without the final slash would show the website: send it to /admin/.
const addSlash = (server) => {
  server.middlewares.use((req, res, next) => {
    if (req.url?.split('?')[0] !== '/admin') return next();
    res.writeHead(302, { Location: '/admin/' });
    res.end();
  });
};
const adminSlash = { name: 'admin-slash', configureServer: addSlash, configurePreviewServer: addSlash };

export default defineConfig({
  plugins: [react(), tailwindcss(), adminSlash],
  build: {
    rollupOptions: {
      // Two pages: the public website and the CRM panel at /admin/
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        admin: resolve(import.meta.dirname, 'admin/index.html'),
      },
    },
  },
});
