# Street Cult · tienda en Astro

## Cómo verla en tu PC
En la Terminal de la app (o PowerShell), parado en esta carpeta:

    npm run dev

Abrí el link que aparece (por ejemplo http://localhost:4321). Los cambios se ven al guardar.

## Dónde se cambia cada cosa
- Productos: `src/data/productos.json`
- WhatsApp, envío gratis, dirección de retiro: `src/lib/tienda.js`
- Guía de talles: `src/data/guia-talles.json`
- Fotos: `public/img/productos/` (en el JSON van como `/img/productos/archivo.jpg`)

## Para conectar la base de datos (admin)
Solo se cambia la función `leerTodos()` en `src/lib/productos.js`.
Tiene que devolver productos con la misma forma que `productos.json`.

## Publicar
`npm run build` arma la carpeta `dist/`, que se sube a cualquier hosting (Netlify, Vercel, Cloudflare Pages).
Antes, cambiá `site` en `astro.config.mjs` por el dominio real.
