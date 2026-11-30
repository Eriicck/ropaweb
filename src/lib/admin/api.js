// Todo lo que el PANEL lee y escribe en Firebase / Cloudinary.
// (La tienda no carga este archivo: solo /admin)
import {
  collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc,
  writeBatch, serverTimestamp, query, orderBy,
} from 'firebase/firestore/lite';
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, sendPasswordResetEmail, signOut,
} from 'firebase/auth';
import { app, db, COL, plano } from '../firebase/cliente.js';
import { cloudinaryConfig } from '../firebase/config.js';

// ───────── Sesión ─────────
export function auth() {
  const a = getAuth(app());
  a.languageCode = 'es'; // los correos de "olvidé mi contraseña" llegan en castellano
  return a;
}
export const escucharSesion = (fn) => onAuthStateChanged(auth(), fn);
export const entrar = (email, clave) => signInWithEmailAndPassword(auth(), email.trim(), clave);
export const recuperarClave = (email) => sendPasswordResetEmail(auth(), email.trim());
export const salir = () => signOut(auth());

export const ERRORES_LOGIN = {
  'auth/invalid-credential': 'Email o contraseña incorrectos.',
  'auth/wrong-password': 'Email o contraseña incorrectos.',
  'auth/user-not-found': 'Email o contraseña incorrectos.',
  'auth/invalid-email': 'El email no tiene un formato válido.',
  'auth/too-many-requests': 'Demasiados intentos. Esperá unos minutos y probá de nuevo.',
  'auth/network-request-failed': 'Sin conexión. Revisá tu internet y probá de nuevo.',
  'auth/user-disabled': 'Esta cuenta está desactivada.',
  'auth/missing-email': 'Escribí tu email.',
  'auth/unauthorized-domain': 'Esta dirección web no está autorizada en Firebase. Agregala en Authentication → Configuración → Dominios autorizados.',
  'auth/operation-not-allowed': 'Falta activar el acceso con correo y contraseña en Firebase (Authentication → Método de acceso).',
};

// Mensaje claro cuando Firebase rechaza algo (casi siempre: reglas de seguridad)
export function explicarError(e) {
  if (e?.code === 'permission-denied') return 'Firebase no te dio permiso. Revisá que tu usuario esté en las reglas (firestore.rules).';
  if (e?.code === 'unavailable') return 'Sin conexión con Firebase. Revisá tu internet.';
  return e?.message || 'Algo salió mal. Probá de nuevo.';
}

// ───────── Lecturas ─────────
async function lista(nombre, orden) {
  const ref = collection(db(), nombre);
  const snap = await getDocs(orden ? query(ref, orderBy(orden, 'desc')) : ref);
  return snap.docs.map((d) => plano({ ...d.data(), id: d.id }));
}
const porOrden = (a, b) => (a.orden ?? 9999) - (b.orden ?? 9999);

export const leerProductos = async () => (await lista(COL.productos)).sort(porOrden);
export const leerReels = async () => (await lista(COL.reels)).sort(porOrden);
export const leerPedidos = () => lista(COL.pedidos, 'creado');

export async function leerConfig() {
  const snap = await getDoc(doc(db(), COL.config, 'tienda'));
  return snap.exists() ? plano(snap.data()) : null;
}
export async function leerAjustes() {
  const snap = await getDoc(doc(db(), COL.privado, 'ajustes'));
  return snap.exists() ? plano(snap.data()) : {};
}

// ───────── Escrituras ─────────
// Firestore no acepta "undefined": se limpia antes de guardar
const limpio = (o) => JSON.parse(JSON.stringify(o));

export async function guardarProducto(p) {
  const { id, creado, actualizado, ...datos } = p;
  const ref = id ? doc(db(), COL.productos, id) : doc(collection(db(), COL.productos));
  await setDoc(ref, { ...limpio(datos), actualizado: serverTimestamp(), ...(id ? {} : { creado: serverTimestamp() }) }, { merge: true });
  return ref.id;
}
export const cambiarProducto = (id, campos) => updateDoc(doc(db(), COL.productos, id), { ...limpio(campos), actualizado: serverTimestamp() });
export const borrarProducto = (id) => deleteDoc(doc(db(), COL.productos, id));

export async function guardarReel(r) {
  const { id, ...datos } = r;
  const ref = id ? doc(db(), COL.reels, id) : doc(collection(db(), COL.reels));
  await setDoc(ref, { ...limpio(datos), actualizado: serverTimestamp() }, { merge: true });
  return ref.id;
}
export const borrarReel = (id) => deleteDoc(doc(db(), COL.reels, id));

// Guarda el orden de una lista de una sola vez (productos o reels)
export async function guardarOrden(coleccion, ids) {
  const lote = writeBatch(db());
  ids.forEach((id, i) => lote.update(doc(db(), coleccion, id), { orden: i }));
  await lote.commit();
}

export const guardarConfig = (config) => setDoc(doc(db(), COL.config, 'tienda'), { ...limpio(config), actualizado: serverTimestamp() });
export const guardarAjustes = (ajustes) => setDoc(doc(db(), COL.privado, 'ajustes'), limpio(ajustes), { merge: true });

// Cuenta del stock (sin tocar la base): mover = -1 descuenta, +1 devuelve.
// stocks: { [idProducto]: { [talle]: cantidad } }. Nunca deja números negativos.
export function ajustarStock(stocks, items, mover) {
  const nuevos = Object.fromEntries(Object.entries(stocks).map(([id, s]) => [id, { ...s }]));
  const avisos = [];
  for (const item of items) {
    const id = String(item.id);
    if (!nuevos[id]) { avisos.push(`${item.nombre}: ya no existe, no se tocó el stock`); continue; }
    const actual = Number(nuevos[id][item.talle] ?? 0);
    const cantidad = Number(item.cantidad) || 0;
    if (mover < 0 && actual < cantidad) avisos.push(`${item.nombre} talle ${item.talle}: había ${actual} y se pidieron ${cantidad}`);
    nuevos[id][item.talle] = Math.max(0, actual + mover * cantidad);
  }
  return { stocks: nuevos, avisos };
}

// Estados en los que la mercadería ya está "vendida" (se descuenta del stock)
export const ESTADOS_CON_STOCK = ['confirmado', 'enviado', 'entregado'];

// Cambia el estado del pedido y ajusta el stock en el mismo paso:
// - al pasar a confirmado/enviado/entregado → descuenta cada prenda de su talle (una sola vez)
// - al volver a nuevo o pasar a cancelado → devuelve lo descontado
// Devuelve { stockDescontado, avisos } para mostrar en el panel.
export async function cambiarEstadoPedido(pedido, estado) {
  const yaDescontado = pedido.stockDescontado === true;
  const debeDescontar = ESTADOS_CON_STOCK.includes(estado);
  const mover = debeDescontar && !yaDescontado ? -1 : !debeDescontar && yaDescontado ? 1 : 0;
  const lote = writeBatch(db());
  const avisos = [];

  if (mover !== 0) {
    // Se leen los productos actuales para no dejar stock negativo y saltear los que ya no existen
    const ids = [...new Set((pedido.items ?? []).map((i) => String(i.id)))];
    const snaps = await Promise.all(ids.map((id) => getDoc(doc(db(), COL.productos, id))));
    const actuales = Object.fromEntries(snaps.filter((s) => s.exists()).map((s) => [s.id, s.data().stock ?? {}]));
    const { stocks, avisos: a } = ajustarStock(actuales, pedido.items ?? [], mover);
    avisos.push(...a);
    for (const [id, stock] of Object.entries(stocks)) {
      lote.update(doc(db(), COL.productos, id), { stock, actualizado: serverTimestamp() });
    }
  }

  const stockDescontado = mover === -1 ? true : mover === 1 ? false : yaDescontado;
  lote.update(doc(db(), COL.pedidos, pedido.id), { estado, stockDescontado, actualizado: serverTimestamp() });
  await lote.commit();
  return { stockDescontado, movimiento: mover, avisos };
}
export const borrarPedido = (id) => deleteDoc(doc(db(), COL.pedidos, id));

// Primera vez: copia a Firebase los productos, reels y portada que hoy están en los archivos
export async function importarDatosIniciales({ productos, reels, config }) {
  const lote = writeBatch(db());
  productos.forEach((p, i) => {
    const { id, ...datos } = p;
    lote.set(doc(db(), COL.productos, String(id)), { ...limpio(datos), visible: true, orden: i, creado: serverTimestamp() });
  });
  reels.forEach((r, i) => {
    const { id, video, ...datos } = r;
    lote.set(doc(db(), COL.reels, String(id)), { ...limpio(datos), orden: i });
  });
  lote.set(doc(db(), COL.config, 'tienda'), limpio(config));
  await lote.commit();
}

// ───────── Publicar ─────────
// Le avisa a Netlify que vuelva a armar la tienda con los datos nuevos (≈ 1 minuto)
export async function publicar(buildHook) {
  if (!/^https:\/\/api\.netlify\.com\/build_hooks\/[\w-]+$/.test(buildHook || '')) {
    throw new Error('Falta el link de publicación de Netlify (Inicio → Ajustes).');
  }
  // "no-cors": Netlify recibe el aviso aunque el navegador no pueda leer la respuesta
  await fetch(buildHook, { method: 'POST', mode: 'no-cors' });
}

// ───────── Fotos (Cloudinary) ─────────
// Achica la foto en el navegador antes de subirla: sube más rápido y la tienda carga mejor
async function achicar(archivo, maximo = 1600) {
  if (!archivo.type.startsWith('image/') || archivo.type === 'image/gif') return archivo;
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, maximo / Math.max(bitmap.width, bitmap.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(bitmap.width * escala);
  lienzo.height = Math.round(bitmap.height * escala);
  lienzo.getContext('2d').drawImage(bitmap, 0, 0, lienzo.width, lienzo.height);
  const blob = await new Promise((r) => lienzo.toBlob(r, 'image/webp', 0.85));
  return blob ?? archivo;
}

export async function subirFoto(archivo) {
  const { cloudName, preset, carpeta } = cloudinaryConfig;
  if (!cloudName || !preset) throw new Error('Falta configurar Cloudinary (src/lib/firebase/config.js).');
  const form = new FormData();
  form.append('file', await achicar(archivo));
  form.append('upload_preset', preset);
  if (carpeta) form.append('folder', carpeta);
  const r = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: form });
  const datos = await r.json();
  if (datos.error) throw new Error(datos.error.message);
  // f_auto,q_auto: Cloudinary entrega el formato y la calidad justos para cada celular
  return datos.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
}

// ───────── Ayudas ─────────
export function slugDe(texto) {
  return String(texto)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
