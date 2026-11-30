// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Dirección pública de la tienda. Si conectás un dominio propio, cambiala acá:
// se usa para armar los links que se ven al compartir por WhatsApp/Instagram.
export default defineConfig({
  site: 'https://ropaaweb.netlify.app',
  integrations: [react()],
  redirects: { '/tienda': '/tienda/todos' },
  // Cada página se guarda como archivo .html: así los links abren directo, sin una "/" extra al final
  build: { format: 'file' },
  trailingSlash: 'never',
});
