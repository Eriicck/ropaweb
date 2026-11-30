// Franja amarilla y portada: primero lo que guardaste en /admin (Firebase),
// y si no hay nada, los valores por defecto de tienda.js.
import { PROMO, PORTADA, CATEGORIAS } from './tienda.js';
import { configDeFirebase } from './firebase/lectura.js';

export async function obtenerConfig() {
  const fb = (await configDeFirebase()) ?? {};
  const portada = { ...PORTADA, ...(fb.portada ?? {}) };
  portada.boton = { ...PORTADA.boton, ...(fb.portada?.boton ?? {}) };
  portada.botonSecundario = { ...PORTADA.botonSecundario, ...(fb.portada?.botonSecundario ?? {}) };
  portada.campana = { ...PORTADA.campana, ...(fb.portada?.campana ?? {}) };
  // Solo fotos de categorías que existen; si no queda ninguna, las de tienda.js
  const validas = (Array.isArray(portada.fotos) ? portada.fotos : [])
    .filter((f) => CATEGORIAS.some((c) => c.slug === f?.categoria));
  portada.fotos = validas.length ? validas : PORTADA.fotos;
  const promo = Array.isArray(fb.promo) ? fb.promo.filter((t) => String(t).trim()) : PROMO;
  return { promo, portada };
}

// Foto real para cada foto de la portada / acceso de categoría:
// 1) la imagen propia cargada en el panel, 2) la foto de la categoría (tienda.js),
// 3) la del producto indicado, 4) la del primer producto de la categoría.
export function resolverFoto(foto, productos) {
  const cat = CATEGORIAS.find((c) => c.slug === foto.categoria);
  const delaCategoria = productos.filter((p) => p.categoria === cat?.nombre);
  const prod = productos.find((p) => p.slug === foto.producto) ?? delaCategoria[0];
  const src = foto.imagen || cat?.imagen || prod?.fotos?.[0]?.src || '';
  const alt = foto.imagen
    ? (foto.alt || `Ropa de ${cat?.nombre ?? ''}`)
    : (cat?.imagen ? cat.alt : prod?.fotos?.[0]?.alt) || '';
  return { ...foto, nombre: cat?.nombre ?? foto.categoria, href: `/tienda/${foto.categoria}`, src, alt, cantidad: delaCategoria.length };
}
