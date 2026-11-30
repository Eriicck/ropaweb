// Pedidos: se guardan en Firebase cuando el cliente toca "Enviar por WhatsApp",
// así aparecen en /admin → Pedidos. Si Firebase no está configurado, no hace nada.
import { firebaseActivo } from './firebase/config.js';

// Código corto y fácil de dictar (sin 0/O ni 1/I para no confundir)
export function nuevoCodigo() {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const azar = new Uint32Array(6);
  crypto.getRandomValues(azar);
  return 'SC-' + Array.from(azar, (n) => letras[n % letras.length]).join('');
}

export async function guardarPedido({ codigo, datos, items, total }) {
  if (!firebaseActivo) return false;
  const [{ doc, setDoc, serverTimestamp }, { db, COL }] = await Promise.all([
    import('firebase/firestore/lite'),
    import('./firebase/cliente.js'),
  ]);
  await setDoc(doc(db(), COL.pedidos, codigo), {
    codigo,
    estado: 'nuevo',
    cliente: {
      nombre: datos.nombre.trim().slice(0, 80),
      telefono: datos.telefono.trim().slice(0, 30),
    },
    entrega: datos.entrega === 'envio' ? 'envio' : 'retiro',
    direccion: datos.entrega === 'envio'
      ? `${datos.direccion.trim()}, ${datos.localidad.trim()}`.slice(0, 200)
      : null,
    notas: datos.notas.trim().slice(0, 500) || null,
    items: items.slice(0, 50).map((i) => ({
      id: String(i.id),
      slug: i.slug,
      nombre: i.nombre,
      talle: String(i.talle),
      color: String(i.color),
      cantidad: Number(i.cantidad),
      precio: Number(i.precio),
      foto: i.foto ?? null,
    })),
    total: Number(total),
    creado: serverTimestamp(),
  });
  return true;
}
