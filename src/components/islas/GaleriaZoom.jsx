import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icono from '../Icono.jsx';

// Galería del producto. Al tocar la foto se abre un visor a pantalla completa:
// - Tocar / hacer clic en la foto: acerca ahí mismo. Otro toque: vuelve a la normalidad.
// - Con zoom: arrastrar para moverse por la foto.
// - En el celu: pellizcar con dos dedos. En la PC: rueda del mouse.
// - Botones grandes de "+", "−" y "Cerrar". Tecla Esc o botón "atrás" del celu para salir.
export default function GaleriaZoom({ fotos }) {
  const [actual, setActual] = useState(0);
  const [abierto, setAbierto] = useState(false);
  const disparador = useRef(null);
  const foto = fotos[actual];

  const cerrar = useCallback(() => {
    setAbierto(false);
    setTimeout(() => disparador.current?.focus({ preventScroll: true }), 50);
  }, []);

  return (
    <div className="galeria">
      <button
        ref={disparador}
        type="button"
        className="galeria-principal"
        aria-label="Ampliar foto"
        onClick={() => setAbierto(true)}
      >
        <img src={foto.src} alt={foto.alt} width="1200" height="1500" fetchPriority="high" />
        <span className="galeria-pista"><Icono nombre="lupa" tamano={16} /> Ampliar</span>
      </button>

      {fotos.length > 1 && (
        <div className="galeria-miniaturas" role="group" aria-label="Fotos del producto">
          {fotos.map((f, i) => (
            <button key={f.src} type="button" aria-label={`Ver foto ${i + 1}`} aria-pressed={i === actual} onClick={() => setActual(i)}>
              <img src={f.src} alt="" width="120" height="150" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {abierto && createPortal(
        <Visor fotos={fotos} inicio={actual} alCambiar={setActual} alCerrar={cerrar} />,
        document.body,
      )}
    </div>
  );
}

const MIN = 1;
const MAX = 4;
const PASO_TOQUE = 2.5;
const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

function Visor({ fotos, inicio, alCambiar, alCerrar }) {
  const [indice, setIndice] = useState(inicio);
  const [vista, setVista] = useState({ s: 1, x: 0, y: 0 });
  const [arrastrando, setArrastrando] = useState(false);
  const marco = useRef(null);
  const imagen = useRef(null);
  const botonCerrar = useRef(null);
  const punteros = useRef(new Map());
  const gesto = useRef(null);
  const vistaRef = useRef(vista);
  vistaRef.current = vista;
  const foto = fotos[indice];

  // Tamaño en pantalla de la foto sin zoom (encajada en el marco)
  const medidas = () => {
    const m = marco.current.getBoundingClientRect();
    const img = imagen.current;
    const prop = (img.naturalWidth || 4) / (img.naturalHeight || 5);
    const ancho = Math.min(m.width, m.height * prop);
    return { m, ancho, alto: ancho / prop };
  };

  // Evita que la foto se escape del marco al moverla
  const ajustar = useCallback((s, x, y) => {
    if (!marco.current || !imagen.current) return { s, x, y };
    const { m, ancho, alto } = medidas();
    const maxX = Math.max(0, (ancho * s - m.width) / 2);
    const maxY = Math.max(0, (alto * s - m.height) / 2);
    return { s, x: limitar(x, -maxX, maxX), y: limitar(y, -maxY, maxY) };
  }, []);

  // Zoom manteniendo fijo el punto (px, py) relativo al centro del marco
  const zoomEn = useCallback((nuevaS, px = 0, py = 0) => {
    const { s, x, y } = vistaRef.current;
    const s2 = limitar(nuevaS, MIN, MAX);
    const k = s2 / s;
    setVista(ajustar(s2, px - (px - x) * k, py - (py - y) * k));
  }, [ajustar]);

  const relativo = (cx, cy) => {
    const m = marco.current.getBoundingClientRect();
    return [cx - (m.left + m.width / 2), cy - (m.top + m.height / 2)];
  };

  const reiniciar = () => setVista({ s: 1, x: 0, y: 0 });
  const irA = (n) => {
    const i = (n + fotos.length) % fotos.length;
    setIndice(i);
    alCambiar(i);
    reiniciar();
  };

  // Bloquear el scroll de la página, foco en "Cerrar", y botón "atrás" del celu cierra
  useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    botonCerrar.current?.focus();
    history.pushState({ visor: true }, '');
    const alVolver = () => alCerrar();
    window.addEventListener('popstate', alVolver);
    return () => {
      document.body.style.overflow = anterior;
      window.removeEventListener('popstate', alVolver);
    };
  }, [alCerrar]);

  const salir = () => {
    if (history.state?.visor) history.back(); // dispara popstate → alCerrar
    else alCerrar();
  };

  // Teclado
  useEffect(() => {
    const tecla = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); salir(); }
      else if (e.key === '+' || e.key === '=') zoomEn(vistaRef.current.s + 0.75);
      else if (e.key === '-') zoomEn(vistaRef.current.s - 0.75);
      else if (e.key === 'ArrowRight' && fotos.length > 1) irA(indice + 1);
      else if (e.key === 'ArrowLeft' && fotos.length > 1) irA(indice - 1);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });

  // Rueda del mouse (necesita escucha "no pasiva" para no mover la página)
  useEffect(() => {
    const el = marco.current;
    const rueda = (e) => {
      e.preventDefault();
      const [px, py] = relativo(e.clientX, e.clientY);
      zoomEn(vistaRef.current.s * (e.deltaY < 0 ? 1.2 : 1 / 1.2), px, py);
    };
    el.addEventListener('wheel', rueda, { passive: false });
    return () => el.removeEventListener('wheel', rueda);
  }, [zoomEn]);

  // Gestos con mouse o dedos
  const alBajar = (e) => {
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* algunos navegadores no lo permiten */ }
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const lista = [...punteros.current.values()];
    const v = vistaRef.current;
    if (lista.length === 1) {
      gesto.current = { tipo: 'toque', x0: e.clientX, y0: e.clientY, vx: v.x, vy: v.y, movido: false };
    } else if (lista.length === 2) {
      const [a, b] = lista;
      gesto.current = {
        tipo: 'pellizco',
        d0: Math.hypot(a.x - b.x, a.y - b.y),
        s0: v.s, x0: v.x, y0: v.y,
        c: relativo((a.x + b.x) / 2, (a.y + b.y) / 2),
      };
    }
  };

  const alMover = (e) => {
    if (!punteros.current.has(e.pointerId)) return;
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesto.current;
    if (!g) return;
    if (g.tipo === 'pellizco' && punteros.current.size === 2) {
      const [a, b] = [...punteros.current.values()];
      const s2 = limitar(g.s0 * (Math.hypot(a.x - b.x, a.y - b.y) / g.d0), MIN, MAX);
      const k = s2 / g.s0;
      const [px, py] = g.c;
      setVista(ajustar(s2, px - (px - g.x0) * k, py - (py - g.y0) * k));
    } else if (g.tipo === 'toque') {
      const dx = e.clientX - g.x0;
      const dy = e.clientY - g.y0;
      if (!g.movido && Math.hypot(dx, dy) > 6) { g.movido = true; setArrastrando(true); }
      if (g.movido && vistaRef.current.s > 1) {
        setVista(ajustar(vistaRef.current.s, g.vx + dx, g.vy + dy));
      }
    }
  };

  const alSoltar = (e) => {
    punteros.current.delete(e.pointerId);
    const g = gesto.current;
    if (g?.tipo === 'toque' && !g.movido && punteros.current.size === 0) {
      // Toque simple: acercar en ese punto, o volver a la normalidad
      if (vistaRef.current.s > 1) reiniciar();
      else {
        const [px, py] = relativo(e.clientX, e.clientY);
        zoomEn(PASO_TOQUE, px, py);
      }
    }
    if (punteros.current.size === 0) { gesto.current = null; setArrastrando(false); }
    else if (g?.tipo === 'pellizco') gesto.current = null; // queda un dedo: no hacer nada raro
  };

  const conZoom = vista.s > 1.01;

  return (
    <div className="visor" role="dialog" aria-modal="true" aria-label={`Foto ampliada: ${foto.alt}`}>
      <div className="visor-barra">
        <p className="visor-ayuda" aria-live="polite">
          {conZoom ? 'Arrastrá para mover · Tocá para alejar' : 'Tocá la foto para acercar'}
        </p>
        <div className="visor-controles">
          <button type="button" className="visor-boton" onClick={() => zoomEn(vista.s - 0.75)} disabled={!conZoom} aria-label="Alejar">
            <Icono nombre="menos" />
          </button>
          <span className="visor-nivel" aria-hidden="true">{Math.round(vista.s * 100)}%</span>
          <button type="button" className="visor-boton" onClick={() => zoomEn(vista.s + 0.75)} disabled={vista.s >= MAX} aria-label="Acercar">
            <Icono nombre="mas" />
          </button>
          <button ref={botonCerrar} type="button" className="visor-boton visor-cerrar" onClick={salir}>
            <Icono nombre="cerrar" /> <span>Cerrar</span>
          </button>
        </div>
      </div>

      <div
        ref={marco}
        className={`visor-marco${conZoom ? ' con-zoom' : ''}${arrastrando ? ' arrastrando' : ''}`}
        onPointerDown={alBajar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
      >
        <img
          ref={imagen}
          src={foto.src}
          alt={foto.alt}
          draggable="false"
          onLoad={reiniciar}
          style={{ transform: `translate3d(${vista.x}px, ${vista.y}px, 0) scale(${vista.s})` }}
        />
      </div>

      {fotos.length > 1 && (
        <>
          <button type="button" className="visor-boton visor-flecha visor-anterior" onClick={() => irA(indice - 1)} aria-label="Foto anterior">
            <Icono nombre="izquierda" />
          </button>
          <button type="button" className="visor-boton visor-flecha visor-siguiente" onClick={() => irA(indice + 1)} aria-label="Foto siguiente">
            <Icono nombre="derecha" />
          </button>
        </>
      )}
    </div>
  );
}
