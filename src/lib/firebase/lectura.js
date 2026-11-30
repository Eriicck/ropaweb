// Lecturas que hace la TIENDA al armarse (npm run build / Netlify).
// Si Firebase no está configurado, no responde o está vacío, se usan los JSON de respaldo.
import { collection, doc, getDoc, getDocs } from 'firebase/firestore/lite';
import { firebaseActivo } from './config.js';
import { db, COL, plano, conTiempoLimite } from './cliente.js';

const cache = new Map();

async function leerColeccion(nombre) {
  if (!firebaseActivo) return null;
  if (cache.has(nombre)) return cache.get(nombre);
  const promesa = (async () => {
    try {
      const snap = await conTiempoLimite(getDocs(collection(db(), nombre)));
      const lista = snap.docs.map((d) => plano({ ...d.data(), id: d.id }));
      return lista.length ? lista : null;
    } catch (e) {
      console.warn(`[firebase] No se pudo leer "${nombre}", uso el JSON de respaldo:`, e.message);
      return null;
    }
  })();
  cache.set(nombre, promesa);
  return promesa;
}

const porOrden = (a, b) => (a.orden ?? 9999) - (b.orden ?? 9999) || String(a.nombre ?? a.titulo ?? '').localeCompare(b.nombre ?? b.titulo ?? '');

export async function productosDeFirebase() {
  const lista = await leerColeccion(COL.productos);
  return lista ? lista.filter((p) => p.visible !== false).sort(porOrden) : null;
}

export async function reelsDeFirebase() {
  const lista = await leerColeccion(COL.reels);
  return lista ? lista.sort(porOrden) : null;
}

export async function configDeFirebase() {
  if (!firebaseActivo) return null;
  if (cache.has('config')) return cache.get('config');
  const promesa = (async () => {
    try {
      const snap = await conTiempoLimite(getDoc(doc(db(), COL.config, 'tienda')));
      return snap.exists() ? plano(snap.data()) : null;
    } catch (e) {
      console.warn('[firebase] No se pudo leer la configuración:', e.message);
      return null;
    }
  })();
  cache.set('config', promesa);
  return promesa;
}
