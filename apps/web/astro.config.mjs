import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';
import cloudflare from '@astrojs/cloudflare';
import { fileURLToPath } from 'node:url';

const uiSrc = fileURLToPath(new URL('../../packages/ui/src', import.meta.url));
const sharedSrc = fileURLToPath(new URL('../../packages/shared/src', import.meta.url));
const layoutsSrc = fileURLToPath(new URL('./src/layouts', import.meta.url));

export default defineConfig({
  site: 'https://meucanto.com.br',
  integrations: [
    react(),
    tailwind({
      applyBaseStyles: false,
    }),
  ],
  // SSR no Cloudflare Pages Functions (necessário para auth/middleware/API routes)
  output: 'server',
  adapter: cloudflare({
    imageService: 'passthrough',
  }),
  vite: {
    resolve: {
      alias: [
        // Estilos (mais específicos primeiro - a ordem importa no alias do Vite)
        { find: '@meucanto/ui/global.css', replacement: `${uiSrc}/global.css` },
        { find: '@meucanto/ui/tokens.css', replacement: `${uiSrc}/tokens/index.css` },
        // Design System - componentes (React)
        { find: '@meucanto/ui', replacement: `${uiSrc}/index.ts` },
        // Libs do app
        { find: '@meucanto/lib', replacement: `${fileURLToPath(new URL('./src/lib', import.meta.url))}` },
        // Layouts
        { find: '@meucanto/layouts', replacement: `${layoutsSrc}` },
        // Tipos e utilitários compartilhados
        { find: '@meucanto/shared', replacement: `${sharedSrc}/index.ts` },
      ],
    },
    optimizeDeps: {
      include: ['@meucanto/ui'],
    },
  },
  experimental: {
    clientPrerender: true,
  },
});
