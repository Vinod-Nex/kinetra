// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

const EXCLUDED_SITEMAP_PATHS = new Set([
  '/404',
  '/cart',
  '/checkout',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/logout',
  '/account',
  '/dashboard',
]);

// https://astro.build/config
export default defineConfig({
  site: 'https://kinetra.sport',
  output: 'static',
  adapter: cloudflare({
    imageService: 'compile',
  }),
  integrations: [
    react(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname.replace(/\/+$/, '') || '/';
        return !EXCLUDED_SITEMAP_PATHS.has(pathname) && !pathname.startsWith('/order/');
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@lib': path.resolve('./src/lib'),
        '@data': path.resolve('./src/data'),
        '@components': path.resolve('./src/components'),
      },
    },
  },
});