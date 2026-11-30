// Favoritos guardados en el navegador de cada persona (no necesita cuenta).
// Cuando haya login, se pueden pasar a la base de datos cambiando solo este archivo.
export const CLAVE_FAVORITOS = 'streetcult-favoritos-v1';

export function leerFavoritos() {
  try {
    const lista = JSON.parse(localStorage.getItem(CLAVE_FAVORITOS) ?? '[]');
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

export const esFavorito = (slug) => leerFavoritos().includes(slug);

// Agrega o quita. Devuelve true si quedó guardado.
export function alternarFavorito(slug) {
  const lista = leerFavoritos();
  const ahora = !lista.includes(slug);
  const nueva = ahora ? [...lista, slug] : lista.filter((s) => s !== slug);
  try { localStorage.setItem(CLAVE_FAVORITOS, JSON.stringify(nueva)); } catch { /* modo privado */ }
  window.dispatchEvent(new CustomEvent('favoritos:cambio'));
  return ahora;
}

// Mensajito abajo de la pantalla ("Link copiado", "Guardado en favoritos")
let temporizador;
export function avisar(texto) {
  const caja = document.getElementById('aviso-global');
  if (!caja) return;
  caja.textContent = texto;
  caja.classList.add('visible');
  clearTimeout(temporizador);
  temporizador = setTimeout(() => caja.classList.remove('visible'), 2200);
}
