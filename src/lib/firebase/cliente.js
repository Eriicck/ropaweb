// Inicia Firebase una sola vez y entrega la base de datos.
// Se usa la versión "lite" de Firestore: más liviana, lee y escribe sin tiempo real.
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore/lite';
import { firebaseConfig, firebaseActivo } from './config.js';

let _db = null;

export function app() {
  if (!firebaseActivo) throw new Error('Firebase no está configurado (src/lib/firebase/config.js)');
  return getApps().length ? getApp() : initializeApp(firebaseConfig);
}

export function db() {
  if (!_db) _db = getFirestore(app());
  return _db;
}

// Nombres de las colecciones (las "carpetas" de la base de datos)
export const COL = {
  productos: 'productos',
  reels: 'reels',
  pedidos: 'pedidos',
  config: 'config',     // documento config/tienda (franja, portada)
  privado: 'privado',   // documento privado/ajustes (solo el admin lo ve)
};

// Firestore devuelve fechas como objetos especiales: se pasan a texto ISO
export function plano(valor) {
  return JSON.parse(JSON.stringify(valor, (k, v) =>
    v && typeof v === 'object' && typeof v.seconds === 'number' && typeof v.nanoseconds === 'number'
      ? new Date(v.seconds * 1000).toISOString()
      : v));
}

export function conTiempoLimite(promesa, ms = 10000) {
  return Promise.race([
    promesa,
    new Promise((_, rechazar) => setTimeout(() => rechazar(new Error('Firebase tardó demasiado')), ms)),
  ]);
}
