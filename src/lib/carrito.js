// Carrito compartido entre todas las partes de la página (botón del header,
// "agregar" en la ficha, página /carrito). Se guarda en el navegador, así no
// se pierde al recargar o cerrar la pestaña.
import { useSyncExternalStore } from 'react';

const CLAVE = 'streetcult-carrito-v1';
const VACIO = [];
let items = VACIO;
let cargado = false;
const oyentes = new Set();

function cargar() {
  if (cargado || typeof window === 'undefined') return;
  cargado = true;
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
    if (Array.isArray(guardado)) items = guardado;
  } catch {
    items = VACIO;
  }
  // Si el carrito cambia en otra pestaña, actualizar esta también
  window.addEventListener('storage', (e) => {
    if (e.key !== CLAVE) return;
    try { items = JSON.parse(e.newValue ?? '[]'); } catch { items = VACIO; }
    oyentes.forEach((fn) => fn());
  });
}

function guardar(nuevos) {
  items = nuevos;
  try { localStorage.setItem(CLAVE, JSON.stringify(items)); } catch { /* modo privado: sigue en memoria */ }
  oyentes.forEach((fn) => fn());
}

const clave = (i) => `${i.id}|${i.talle}|${i.color}`;

export function agregar({ producto, talle, color, cantidad = 1 }) {
  cargar();
  const max = producto.stock?.[talle] ?? 99;
  const nuevo = {
    id: producto.id,
    slug: producto.slug,
    nombre: producto.nombre,
    precio: producto.precio,
    foto: producto.fotos?.[0]?.src ?? '',
    talle,
    color,
    cantidad: Math.min(cantidad, max),
    max,
  };
  const existente = items.find((i) => clave(i) === clave(nuevo));
  if (existente) {
    guardar(items.map((i) => (i === existente ? { ...i, cantidad: Math.min(i.cantidad + cantidad, max) } : i)));
  } else {
    guardar([...items, nuevo]);
  }
}

export function cambiarCantidad(item, cantidad) {
  if (cantidad < 1) return quitar(item);
  guardar(items.map((i) => (clave(i) === clave(item) ? { ...i, cantidad: Math.min(cantidad, i.max) } : i)));
}

export function quitar(item) {
  guardar(items.filter((i) => clave(i) !== clave(item)));
}

export function vaciar() {
  guardar(VACIO);
}

function suscribir(fn) {
  cargar();
  oyentes.add(fn);
  return () => oyentes.delete(fn);
}

export function useCarrito() {
  const lista = useSyncExternalStore(suscribir, () => { cargar(); return items; }, () => VACIO);
  const unidades = lista.reduce((a, i) => a + i.cantidad, 0);
  const total = lista.reduce((a, i) => a + i.precio * i.cantidad, 0);
  return { items: lista, unidades, total };
}

export const claveItem = clave;
