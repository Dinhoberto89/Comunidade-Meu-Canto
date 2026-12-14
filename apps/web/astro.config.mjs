import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  site: 'https://meucanto.com.br',
  integrations: [
    react(),
    tailwind({
      applyBaseStyles: false,
    }),
  ],
  output: 'static',
  adapter: undefined,
  vite: {
    resolve: {
      alias: {
        '@meucanto/ui': '/packages/ui/src/index.ts',
        '@meucanto/shared': '/packages/shared/src/index.ts',
      },
    },
    optimizeDeps: {
      include: ['@meucanto/ui'],
    },
  },
  experimental: {
    clientPrerender: true,
  },
});