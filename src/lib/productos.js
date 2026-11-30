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

async function leerTodos() {
  return datos;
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
