// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Cambiá "site" por el dominio real cuando publiques la tienda:
// se usa para armar los links que se ven al compartir por WhatsApp/Instagram.
export default defineConfig({
  site: 'https://streetcult.com.ar',
  integrations: [react()],
  redirects: { '/tienda': '/tienda/todos' },
});
