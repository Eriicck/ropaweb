import { useEffect, useMemo, useRef, useState } from 'react';
import Icono from '../Icono.jsx';
import { precio } from '../../lib/formato.js';

// "Campera" encuentra "campéra", "NIÑOS" encuentra "ninos", etc.
const normalizar = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export default function Buscador({ productos }) {
  const dialogo = useRef(null);
  const entrada = useRef(null);
  const [texto, setTexto] = useState('');

  const resultados = useMemo(() => {
    const q = normalizar(texto);
    if (!q) return [];
    const palabras = q.split(/\s+/);
    return productos.filter((p) => {
      const donde = normalizar(`${p.nombre} ${p.categoria} ${p.descripcion ?? ""}`);
      return palabras.every((w) => donde.includes(w));
    });
  }, [texto, productos]);

  const abrir = () => {
    dialogo.current?.showModal();
    requestAnimationFrame(() => entrada.current?.focus());
  };
  const cerrar = () => dialogo.current?.close();

  // Atajo: tecla "/" abre el buscador en la PC
  useEffect(() => {
    const tecla = (e) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        abrir();
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);

  return (
    <>
      <button type="button" className="boton-icono" onClick={abrir} aria-label="Buscar productos">
        <Icono nombre="buscar" />
      </button>

      <dialog
        ref={dialogo}
        className="buscador"
        aria-label="Buscar productos"
        onClick={(e) => e.target === dialogo.current && cerrar()}
        onClose={() => setTexto('')}
      >
        <div className="buscador-caja">
          <form role="search" className="buscador-barra" onSubmit={(e) => {
            e.preventDefault();
            if (resultados[0]) window.location.href = `/producto/${resultados[0].slug}`;
          }}>
            <Icono nombre="buscar" className="buscador-lupa" />
            <label htmlFor="buscador-entrada" className="solo-lectores">Qué estás buscando</label>
            <input
              ref={entrada}
              id="buscador-entrada"
              type="search"
              className="buscador-entrada"
              placeholder="Buscá hoodie, jean, zapatillas…"
              autoComplete="off"
              enterKeyHint="search"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
            />
            <button type="button" className="boton-icono" onClick={cerrar} aria-label="Cerrar buscador">
              <Icono nombre="cerrar" />
            </button>
          </form>

          <div className="buscador-resultados" aria-live="polite">
            {texto && resultados.length === 0 && (
              <p className="texto-suave buscador-vacio">No encontramos nada con “{texto}”. Probá con otra palabra.</p>
            )}
            {resultados.length > 0 && (
              <ul>
                {resultados.map((p) => (
                  <li key={p.slug}>
                    <a href={`/producto/${p.slug}`} className="buscador-item">
                      <img src={p.foto} alt="" width="64" height="80" loading="lazy" />
                      <span>
                        <span className="buscador-nombre">{p.nombre}</span>
                        <span className="texto-suave buscador-cat">{p.categoria}</span>
                      </span>
                      <span className="precio">{precio(p.precio)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {!texto && <p className="texto-suave buscador-vacio">Escribí el nombre de una prenda o una categoría.</p>}
          </div>
        </div>
      </dialog>
    </>
  );
}
