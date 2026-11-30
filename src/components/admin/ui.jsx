// Piezas chicas que se repiten en todo el panel
import { useCallback, useEffect, useRef, useState } from 'react';
import Icono from '../Icono.jsx';

export function Campo({ id, etiqueta, ayuda, children }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {ayuda && <p className="ayuda">{ayuda}</p>}
    </div>
  );
}

export function Interruptor({ valor, alCambiar, etiqueta }) {
  return (
    <label className="adm-interruptor">
      <input type="checkbox" checked={!!valor} onChange={(e) => alCambiar(e.target.checked)} />
      <span className="pista" aria-hidden="true" />
      {etiqueta}
    </label>
  );
}

export function Aviso({ tipo = 'info', children }) {
  const icono = { info: 'info', alerta: 'alerta', error: 'alerta', ok: 'check' }[tipo];
  return (
    <div className={`adm-aviso adm-aviso-${tipo}`} role={tipo === 'error' ? 'alert' : undefined}>
      <Icono nombre={icono} tamano={18} />
      <div>{children}</div>
    </div>
  );
}

// Panel que se abre desde la derecha (formularios). Se cierra con Esc o "Cancelar".
export function Hoja({ titulo, alCerrar, pie, children }) {
  const caja = useRef(null);
  useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    caja.current?.querySelector('input, select, textarea')?.focus();
    const tecla = (e) => e.key === 'Escape' && alCerrar();
    window.addEventListener('keydown', tecla);
    return () => { document.body.style.overflow = anterior; window.removeEventListener('keydown', tecla); };
  }, [alCerrar]);
  return (
    <div className="adm-hoja" onMouseDown={(e) => e.target === e.currentTarget && alCerrar()}>
      <div className="adm-hoja-caja" ref={caja} role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="adm-hoja-cabeza">
          <h2>{titulo}</h2>
          <button type="button" className="boton-icono" onClick={alCerrar} aria-label="Cerrar"><Icono nombre="cerrar" /></button>
        </div>
        <div className="adm-hoja-cuerpo">{children}</div>
        {pie && <div className="adm-hoja-pie">{pie}</div>}
      </div>
    </div>
  );
}

// Mensajito flotante ("Guardado", "Error…")
export function useToast() {
  const [toast, setToast] = useState(null);
  const temporizador = useRef();
  const mostrar = useCallback((texto, error = false) => {
    setToast({ texto, error });
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setToast(null), error ? 6000 : 2500);
  }, []);
  const elemento = toast && (
    <div className={`adm-toast${toast.error ? ' error' : ''}`} role="status" aria-live="polite">{toast.texto}</div>
  );
  return [mostrar, elemento];
}

export const fechaCorta = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
};
