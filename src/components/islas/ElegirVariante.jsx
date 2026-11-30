import { useEffect, useRef, useState } from 'react';
import Icono from '../Icono.jsx';
import { agregar } from '../../lib/carrito.js';
import { medir } from '../../lib/medir.js';

// Elegir talle + color + cantidad y agregar al carrito, todo en un paso.
export default function ElegirVariante({ producto }) {
  const conStock = producto.talles.filter((t) => (producto.stock?.[t] ?? 0) > 0);
  const [talle, setTalle] = useState(conStock.length === 1 ? conStock[0] : null);
  const [color, setColor] = useState(producto.colores.length === 1 ? producto.colores[0].nombre : null);
  const [cantidad, setCantidad] = useState(1);
  const [faltan, setFaltan] = useState({ talle: false, color: false });
  const [agregado, setAgregado] = useState(false);
  const grupoTalle = useRef(null);
  const grupoColor = useRef(null);

  const maximo = talle ? producto.stock[talle] : 1;
  const agotado = conStock.length === 0;

  useEffect(() => { setCantidad((c) => Math.min(c, maximo)); }, [maximo]);
  useEffect(() => {
    if (!agregado) return;
    const t = setTimeout(() => setAgregado(false), 6000);
    return () => clearTimeout(t);
  }, [agregado]);

  const alAgregar = () => {
    const falta = { talle: !talle, color: !color };
    setFaltan(falta);
    if (falta.talle) return grupoTalle.current?.querySelector('button:not([disabled])')?.focus();
    if (falta.color) return grupoColor.current?.querySelector('button')?.focus();
    agregar({ producto, talle, color, cantidad });
    medir('agregar', { valor: producto.precio * cantidad, items: [{ id: producto.id, nombre: producto.nombre, precio: producto.precio, cantidad, talle, color }] });
    setAgregado(true);
  };

  return (
    <div className="variante">
      <fieldset className="variante-grupo" ref={grupoTalle} aria-describedby={faltan.talle ? 'falta-talle' : undefined}>
        <div className="variante-encabezado">
          <legend>Talle{talle && <span className="texto-suave">: {talle}</span>}</legend>
          {producto.tipo !== 'accesorios' && (
            <button type="button" className="variante-guia" data-abrir-guia={producto.tipo}>
              <Icono nombre="regla" tamano={18} /> Guía de talles
            </button>
          )}
        </div>
        <div className="chips">
          {producto.talles.map((t) => {
            const sinStock = (producto.stock?.[t] ?? 0) === 0;
            return (
              <button
                key={t}
                type="button"
                className={`chip chip-talle${sinStock ? ' chip-agotado' : ''}`}
                aria-pressed={talle === t}
                disabled={sinStock}
                aria-label={sinStock ? `${t}, sin stock` : `Talle ${t}`}
                onClick={() => { setTalle(t); setFaltan((f) => ({ ...f, talle: false })); }}
              >
                {t}
              </button>
            );
          })}
        </div>
        {faltan.talle && <p id="falta-talle" className="variante-falta" role="alert">Elegí un talle</p>}
        {talle && maximo <= 3 && <p className="variante-pocos">¡Quedan solo {maximo}!</p>}
      </fieldset>

      <fieldset className="variante-grupo" ref={grupoColor} aria-describedby={faltan.color ? 'falta-color' : undefined}>
        <legend>Color{color && <span className="texto-suave">: {color}</span>}</legend>
        <div className="chips">
          {producto.colores.map((c) => (
            <button
              key={c.nombre}
              type="button"
              className="chip chip-color"
              aria-pressed={color === c.nombre}
              onClick={() => { setColor(c.nombre); setFaltan((f) => ({ ...f, color: false })); }}
            >
              <span className="muestra" style={{ background: c.hex }} aria-hidden="true" />
              {c.nombre}
            </button>
          ))}
        </div>
        {faltan.color && <p id="falta-color" className="variante-falta" role="alert">Elegí un color</p>}
      </fieldset>

      <div className="variante-comprar">
        <div className="cantidad" role="group" aria-label="Cantidad">
          <button type="button" className="boton-icono" onClick={() => setCantidad((c) => Math.max(1, c - 1))} disabled={cantidad <= 1} aria-label="Restar uno">
            <Icono nombre="menos" />
          </button>
          <output aria-live="polite" aria-label="Cantidad">{cantidad}</output>
          <button type="button" className="boton-icono" onClick={() => setCantidad((c) => Math.min(maximo, c + 1))} disabled={cantidad >= maximo} aria-label="Sumar uno">
            <Icono nombre="mas" />
          </button>
        </div>
        <button type="button" className="boton boton-primario boton-grande variante-agregar" onClick={alAgregar} disabled={agotado}>
          {agotado ? 'Sin stock' : <><Icono nombre="bolsa" tamano={20} /> Agregar<span className="texto-largo"> al carrito</span></>}
        </button>
      </div>

      <div className="aviso-agregado" role="status" aria-live="polite">
        {agregado && (
          <div className="aviso-caja">
            <span className="aviso-check"><Icono nombre="check" tamano={18} /></span>
            <p className="aviso-texto">
              <strong>Agregado al carrito</strong>
              <span>{producto.nombre} · {talle} · {color}</span>
            </p>
            <div className="aviso-botones">
              <button type="button" className="boton boton-secundario" onClick={() => setAgregado(false)}>Seguir</button>
              <a href="/carrito" className="boton boton-primario">Ver carrito</a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
