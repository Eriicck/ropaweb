// ─────────────────────────────────────────────────────────────────────────────
// VENTANILLA DE PRODUCTOS
// Las pantallas nunca leen productos.json directo: le piden los productos a
// estas funciones. Cuando haya base de datos, se cambia SOLO el interior de
// `leerTodos()` (por ejemplo, una consulta a Supabase o a una API) y el resto
// de la web sigue funcionando igual.
//
// Forma de cada producto (la base de datos tiene que devolver lo mismo):
// {
//   id: number, slug: string, nombre: string, categoria: string,
//   tipo: 'superior' | 'inferior' | 'calzado' | 'accesorios',
//   precio: number, precioAnterior: number | null,
//   talles: string[], colores: { nombre: string, hex: string }[],
//   stock: { [talle]: number }, fotos: { src: string, alt: string }[],
//   descripcion: string
// }
// ─────────────────────────────────────────────────────────────────────────────
import datos from '../data/productos.json';
import { CATEGORIAS } from './tienda.js';
import { productosDeFirebase } from './firebase/lectura.js';

// Asegura que cada producto tenga la forma completa (por si en el admin quedó algo vacío)
function normalizar(p) {
  return {
    ...p,
    id: String(p.id),
    precio: Number(p.precio) || 0,
    precioAnterior: p.precioAnterior ? Number(p.precioAnterior) : null,
    talles: Array.isArray(p.talles) ? p.talles : [],
    colores: Array.isArray(p.colores) ? p.colores : [],
    stock: p.stock && typeof p.stock === 'object' ? p.stock : {},
    fotos: Array.isArray(p.fotos) && p.fotos.length ? p.fotos : [{ src: '/favicon.svg', alt: p.nombre ?? '' }],
    descripcion: p.descripcion ?? '',
  };
}

let _todos;
async function leerTodos() {
  // 1º Firebase (lo que cargás en /admin). Si no está o falla: el archivo JSON.
  _todos ??= (async () => ((await productosDeFirebase()) ?? datos).map(normalizar))();
  return _todos;
}

export async function obtenerProductos() {
  return leerTodos();
}

export async function obtenerProducto(slug) {
  const todos = await leerTodos();
  return todos.find((p) => p.slug === slug) ?? null;
}

export async function obtenerPorCategoria(slugCategoria) {
  const todos = await leerTodos();
  if (slugCategoria === 'todos') return todos;
  const cat = CATEGORIAS.find((c) => c.slug === slugCategoria);
  return cat ? todos.filter((p) => p.categoria === cat.nombre) : [];
}

export async function obtenerRelacionados(producto, cantidad = 4) {
  const todos = await leerTodos();
  const misma = todos.filter((p) => p.categoria === producto.categoria && p.id !== producto.id);
  const otras = todos.filter((p) => p.categoria !== producto.categoria);
  return [...misma, ...otras].slice(0, cantidad);
}

// Ayudas que usan las pantallas
export const stockTotal = (p) => Object.values(p.stock ?? {}).reduce((a, b) => a + b, 0);
export const descuento = (p) =>
  p.precioAnterior && p.precioAnterior > p.precio
    ? Math.round((1 - p.precio / p.precioAnterior) * 100)
    : 0;
