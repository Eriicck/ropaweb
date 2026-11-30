// ─────────────────────────────────────────────────────────────────────────────
// VENTANILLA DE REELS (igual que la de productos)
// Las pantallas piden los reels acá. Cuando haya admin con base de datos,
// se cambia solo el interior de `leerTodos()`.
//
// Forma de cada reel:
// { id: number, url: string (link de YouTube Shorts o video), titulo: string,
//   producto: string | null (slug del producto que aparece), activo: boolean }
// ─────────────────────────────────────────────────────────────────────────────
import datos from '../data/reels.json';
import { reelsDeFirebase } from './firebase/lectura.js';

async function leerTodos() {
  // 1º Firebase (lo que cargás en /admin). Si no está o falla: el archivo JSON.
  return (await reelsDeFirebase()) ?? datos;
}

// Saca el código del video de cualquier link de YouTube:
// youtube.com/shorts/XXX, youtube.com/watch?v=XXX, youtu.be/XXX
export function idDeYoutube(url) {
  const m = String(url).match(/(?:shorts\/|watch\?v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}

export async function obtenerReels() {
  const todos = await leerTodos();
  return todos
    .filter((r) => r.activo !== false)
    .map((r) => ({ ...r, video: idDeYoutube(r.url) }))
    .filter((r) => r.video);
}
