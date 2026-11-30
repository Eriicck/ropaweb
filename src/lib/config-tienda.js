// Franja amarilla y portada: primero lo que guardaste en /admin (Firebase),
// y si no hay nada, los valores por defecto de tienda.js.
import { PROMO, PORTADA } from './tienda.js';
import { configDeFirebase } from './firebase/lectura.js';

export async function obtenerConfig() {
  const fb = (await configDeFirebase()) ?? {};
  const portada = { ...PORTADA, ...(fb.portada ?? {}) };
  portada.boton = { ...PORTADA.boton, ...(fb.portada?.boton ?? {}) };
  if (!Array.isArray(portada.collage) || portada.collage.length === 0) portada.collage = PORTADA.collage;
  const promo = Array.isArray(fb.promo) ? fb.promo.filter((t) => String(t).trim()) : PROMO;
  return { promo, portada };
}
