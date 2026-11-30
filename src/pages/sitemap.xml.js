// Mapa del sitio para Google (/sitemap.xml). Se arma solo con los productos y categorías,
// así cada producto nuevo queda incluido al publicar.
import { obtenerProductos, obtenerPorCategoria } from '../lib/productos.js';
import { CATEGORIAS, PRODUCTOS_POR_PAGINA } from '../lib/tienda.js';

export async function GET({ site }) {
  const productos = await obtenerProductos();
  const rutas = [
    { ruta: '/', prioridad: '1.0' },
    { ruta: '/tienda/todos', prioridad: '0.9' },
  ];
  // Páginas de la tienda (con su paginación)
  const todas = [{ slug: 'todos' }, ...CATEGORIAS];
  for (const c of todas) {
    const cantidad = (await obtenerPorCategoria(c.slug)).length;
    const paginas = Math.max(1, Math.ceil(cantidad / PRODUCTOS_POR_PAGINA));
    for (let n = 1; n <= paginas; n++) {
      const ruta = `/tienda/${c.slug}${n > 1 ? `/${n}` : ''}`;
      if (!rutas.some((r) => r.ruta === ruta)) rutas.push({ ruta, prioridad: n === 1 ? '0.8' : '0.5' });
    }
  }
  for (const p of productos) rutas.push({ ruta: `/producto/${p.slug}`, prioridad: '0.7' });
  for (const ruta of ['/ayuda', '/terminos', '/privacidad']) rutas.push({ ruta, prioridad: '0.3' });

  const hoy = new Date().toISOString().slice(0, 10);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rutas.map((r) => `  <url><loc>${new URL(r.ruta, site).href}</loc><lastmod>${hoy}</lastmod><priority>${r.prioridad}</priority></url>`).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
