import { useEffect, useMemo, useRef, useState } from 'react';
import Icono from '../Icono.jsx';
import { useCarrito, cambiarCantidad, quitar, vaciar, claveItem } from '../../lib/carrito.js';
import { precio } from '../../lib/formato.js';
import { nuevoCodigo, guardarPedido } from '../../lib/pedidos.js';
import { medir } from '../../lib/medir.js';

const CLAVE_DATOS = 'streetcult-datos-v1';
const VACIOS = { nombre: '', telefono: '', entrega: 'retiro', direccion: '', localidad: '', notas: '' };

// productosActuales: { [id]: { precio, stock } } para usar siempre precio y stock al día
export default function Checkout({ tienda, productosActuales }) {
  const carrito = useCarrito();
  const [datos, setDatos] = useState(VACIOS);
  const [errores, setErrores] = useState({});
  const [paso, setPaso] = useState('datos'); // datos → revisar → enviado
  const [codigo, setCodigo] = useState(null); // código del pedido (SC-XXXXXX)
  const revisar = useRef(null);
  const formulario = useRef(null);

  // Precios y stock actualizados (por si cambiaron desde que se agregó al carrito)
  const items = useMemo(
    () => carrito.items.map((i) => {
      const actual = productosActuales[i.id];
      if (!actual) return i;
      return { ...i, precio: actual.precio, max: actual.stock?.[i.talle] ?? i.max };
    }),
    [carrito.items, productosActuales],
  );
  const total = items.reduce((a, i) => a + i.precio * i.cantidad, 0);
  const unidades = items.reduce((a, i) => a + i.cantidad, 0);
  const envioGratis = total >= tienda.envioGratisDesde;
  const textoEnvio = datos.entrega === 'retiro' ? 'Gratis' : envioGratis ? 'Gratis' : 'A coordinar';

  // Recordar nombre/teléfono/dirección en este navegador (comodidad)
  useEffect(() => {
    try {
      const g = JSON.parse(localStorage.getItem(CLAVE_DATOS) ?? 'null');
      if (g) setDatos((d) => ({ ...d, ...g, notas: '' }));
    } catch { /* sin acceso al almacenamiento */ }
  }, []);
  useEffect(() => {
    try {
      const { notas, ...guardar } = datos;
      localStorage.setItem(CLAVE_DATOS, JSON.stringify(guardar));
    } catch { /* nada */ }
  }, [datos]);

  useEffect(() => {
    const d = revisar.current;
    if (!d) return;
    if (paso === 'revisar' && !d.open) d.showModal();
    if (paso === 'datos' && d.open) d.close();
  }, [paso]);

  const cambiar = (campo) => (e) => {
    setDatos((d) => ({ ...d, [campo]: e.target.value }));
    if (errores[campo]) setErrores((er) => ({ ...er, [campo]: undefined }));
  };

  const validar = () => {
    const er = {};
    if (datos.nombre.trim().length < 2) er.nombre = 'Escribí tu nombre';
    if (datos.telefono.replace(/\D/g, '').length < 8) er.telefono = 'Escribí un teléfono válido (con código de área)';
    if (datos.entrega === 'envio') {
      if (datos.direccion.trim().length < 4) er.direccion = 'Escribí calle y número';
      if (datos.localidad.trim().length < 2) er.localidad = 'Escribí la localidad o barrio';
    }
    setErrores(er);
    const primero = Object.keys(er)[0];
    if (primero) formulario.current?.querySelector(`[name="${primero}"]`)?.focus();
    return !primero;
  };

  const mensaje = () => {
    const lineas = items.map(
      (i) => `• ${i.cantidad} x ${i.nombre} — Talle ${i.talle} — Color ${i.color} — ${precio(i.precio * i.cantidad)}`,
    );
    const entrega = datos.entrega === 'envio'
      ? `🚚 Envío a domicilio\n📍 ${datos.direccion.trim()}, ${datos.localidad.trim()}`
      : `🏪 Retiro en el local (${tienda.retiro})`;
    return [
      `¡Hola ${tienda.nombre}! Quiero hacer este pedido:`,
      codigo ? `🧾 Pedido ${codigo}` : '',
      '',
      ...lineas,
      '',
      `💰 Total: ${precio(total)}${datos.entrega === 'envio' && !envioGratis ? ' + envío' : ''}`,
      '',
      `👤 ${datos.nombre.trim()}`,
      `📞 ${datos.telefono.trim()}`,
      entrega,
      datos.notas.trim() ? `📝 ${datos.notas.trim()}` : '',
    ].filter((l, i, arr) => !(l === '' && arr[i - 1] === '')).join('\n').trim();
  };
  const linkWhatsapp = () => `https://wa.me/${tienda.whatsapp}?text=${encodeURIComponent(mensaje())}`;

  if (carrito.items.length === 0 && paso !== 'enviado') {
    return (
      <div className="checkout-vacio">
        <Icono nombre="bolsa" tamano={56} />
        <h2>Tu carrito está vacío</h2>
        <p className="texto-suave">Elegí tus prendas y volvé acá para mandarnos el pedido por WhatsApp.</p>
        <a href="/tienda/todos" className="boton boton-primario boton-grande">Ver la tienda <Icono nombre="flecha" /></a>
      </div>
    );
  }

  if (paso === 'enviado') {
    return (
      <div className="checkout-vacio">
        <span className="checkout-ok"><Icono nombre="check" tamano={40} /></span>
        <h2>¡Listo! Terminá el pedido en WhatsApp</h2>
        <p className="texto-suave">Te abrimos WhatsApp con el pedido escrito. Solo falta tocar “Enviar” ahí. Si no se abrió, usá este botón:</p>
        <a href={linkWhatsapp()} target="_blank" rel="noopener" className="boton boton-whatsapp boton-grande">
          <Icono nombre="whatsapp" /> Abrir WhatsApp
        </a>
        <div className="checkout-fin-botones">
          <button type="button" className="boton boton-secundario" onClick={() => { vaciar(); window.location.href = '/'; }}>
            Ya lo envié, vaciar carrito
          </button>
          <button type="button" className="boton boton-secundario" onClick={() => setPaso('datos')}>Volver al pedido</button>
        </div>
      </div>
    );
  }

  const Resumen = ({ compacto }) => (
    <div className="resumen">
      {!compacto && (
        <ul className="resumen-items">
          {items.map((i) => (
            <li key={claveItem(i)}>
              <span className="resumen-foto">
                <img src={i.foto} alt="" width="56" height="70" loading="lazy" />
                <span className="resumen-cant">{i.cantidad}</span>
              </span>
              <span className="resumen-texto">
                <span>{i.nombre}</span>
                <span className="texto-suave">Talle {i.talle} · {i.color}</span>
              </span>
              <span className="precio">{precio(i.precio * i.cantidad)}</span>
            </li>
          ))}
        </ul>
      )}
      <dl className="resumen-totales">
        <div><dt>Subtotal ({unidades} {unidades === 1 ? 'prenda' : 'prendas'})</dt><dd>{precio(total)}</dd></div>
        <div><dt>{datos.entrega === 'retiro' ? 'Retiro en local' : 'Envío'}</dt><dd>{textoEnvio}</dd></div>
        <div className="resumen-total"><dt>Total</dt><dd>{precio(total)}</dd></div>
      </dl>
      {datos.entrega === 'envio' && !envioGratis && (
        <p className="resumen-nota">Sumá {precio(tienda.envioGratisDesde - total)} más y el envío es gratis.</p>
      )}
    </div>
  );

  const irARevisar = (e) => {
    e.preventDefault();
    if (!validar()) return;
    setCodigo((c) => c ?? nuevoCodigo());
    medir('revisar', { valor: total, items });
    setPaso('revisar');
  };

  const enviar = () => {
    // WhatsApp se abre YA (si se espera, el celu lo bloquea); el pedido se guarda en paralelo
    window.open(linkWhatsapp(), '_blank', 'noopener');
    medir('pedido', { valor: total, items });
    guardarPedido({ codigo, datos, items, total }).catch((err) => console.warn('No se guardó el pedido en el panel:', err));
    setPaso('enviado');
  };

  return (
    <div className="checkout">
      {/* Resumen arriba en el celu (se despliega) */}
      <details className="resumen-movil">
        <summary>
          <span><Icono nombre="bolsa" tamano={20} /> Ver resumen ({unidades})</span>
          <strong className="precio">{precio(total)}</strong>
        </summary>
        <Resumen />
      </details>

      <form ref={formulario} className="checkout-form" onSubmit={irARevisar} noValidate>
        <section className="checkout-bloque" aria-labelledby="t-pedido">
          <h2 id="t-pedido" className="checkout-titulo"><span>1</span> Tu pedido</h2>
          <ul className="carrito-items">
            {items.map((i) => (
              <li key={claveItem(i)} className="carrito-item">
                <a href={`/producto/${i.slug}`} className="carrito-foto">
                  <img src={i.foto} alt={i.nombre} width="96" height="120" loading="lazy" />
                </a>
                <div className="carrito-info">
                  <a href={`/producto/${i.slug}`} className="carrito-nombre">{i.nombre}</a>
                  <p className="texto-suave">Talle <strong>{i.talle}</strong> · Color <strong>{i.color}</strong></p>
                  <p className="precio">{precio(i.precio * i.cantidad)}</p>
                  <div className="carrito-acciones">
                    <div className="cantidad" role="group" aria-label={`Cantidad de ${i.nombre}`}>
                      <button type="button" className="boton-icono" onClick={() => cambiarCantidad(i, i.cantidad - 1)} aria-label="Restar uno">
                        <Icono nombre="menos" />
                      </button>
                      <output>{i.cantidad}</output>
                      <button type="button" className="boton-icono" onClick={() => cambiarCantidad(i, i.cantidad + 1)} disabled={i.cantidad >= i.max} aria-label="Sumar uno">
                        <Icono nombre="mas" />
                      </button>
                    </div>
                    <button type="button" className="boton-icono" onClick={() => quitar(i)} aria-label={`Quitar ${i.nombre} del carrito`}>
                      <Icono nombre="tacho" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="checkout-bloque" aria-labelledby="t-entrega">
          <h2 id="t-entrega" className="checkout-titulo"><span>2</span> ¿Cómo lo recibís?</h2>
          <div className="opciones-entrega" role="radiogroup" aria-labelledby="t-entrega">
            <label className="opcion">
              <input type="radio" name="entrega" value="retiro" checked={datos.entrega === 'retiro'} onChange={cambiar('entrega')} />
              <Icono nombre="local" />
              <span><strong>Retiro en el local</strong><span className="texto-suave">{tienda.retiro} · Gratis</span></span>
            </label>
            <label className="opcion">
              <input type="radio" name="entrega" value="envio" checked={datos.entrega === 'envio'} onChange={cambiar('entrega')} />
              <Icono nombre="camion" />
              <span><strong>Envío a domicilio</strong><span className="texto-suave">{envioGratis ? 'Gratis en tu pedido' : `Gratis desde ${precio(tienda.envioGratisDesde)}`}</span></span>
            </label>
          </div>
        </section>

        <section className="checkout-bloque" aria-labelledby="t-datos">
          <h2 id="t-datos" className="checkout-titulo"><span>3</span> Tus datos</h2>
          <div className="campos">
            <Campo id="nombre" etiqueta="Nombre y apellido" error={errores.nombre}>
              <input id="nombre" name="nombre" className="input" autoComplete="name" value={datos.nombre} onChange={cambiar('nombre')} aria-invalid={!!errores.nombre} aria-describedby={errores.nombre ? 'error-nombre' : undefined} />
            </Campo>
            <Campo id="telefono" etiqueta="Teléfono / WhatsApp" ayuda="Con código de área, ej: 11 2345 6789" error={errores.telefono}>
              <input id="telefono" name="telefono" type="tel" inputMode="tel" className="input" autoComplete="tel" value={datos.telefono} onChange={cambiar('telefono')} aria-invalid={!!errores.telefono} aria-describedby={errores.telefono ? 'error-telefono' : 'ayuda-telefono'} />
            </Campo>
            {datos.entrega === 'envio' && (
              <>
                <Campo id="direccion" etiqueta="Calle y número" ayuda="Si es departamento, sumá piso y depto." error={errores.direccion}>
                  <input id="direccion" name="direccion" className="input" autoComplete="street-address" value={datos.direccion} onChange={cambiar('direccion')} aria-invalid={!!errores.direccion} aria-describedby={errores.direccion ? 'error-direccion' : 'ayuda-direccion'} />
                </Campo>
                <Campo id="localidad" etiqueta="Localidad o barrio" error={errores.localidad}>
                  <input id="localidad" name="localidad" className="input" autoComplete="address-level2" value={datos.localidad} onChange={cambiar('localidad')} aria-invalid={!!errores.localidad} aria-describedby={errores.localidad ? 'error-localidad' : undefined} />
                </Campo>
              </>
            )}
            <Campo id="notas" etiqueta="Aclaraciones (opcional)">
              <textarea id="notas" name="notas" className="input" rows={2} value={datos.notas} onChange={cambiar('notas')} />
            </Campo>
          </div>
        </section>

        <button type="submit" className="boton boton-primario boton-grande boton-ancho checkout-continuar">
          Revisar pedido <Icono nombre="flecha" />
        </button>
      </form>

      {/* Resumen al costado en PC (siempre visible) */}
      <aside className="resumen-lateral" aria-label="Resumen del pedido">
        <h2 className="checkout-titulo">Resumen</h2>
        <Resumen />
        <button type="button" className="boton boton-primario boton-grande boton-ancho" onClick={irARevisar}>
          Revisar pedido <Icono nombre="flecha" />
        </button>
      </aside>

      {/* Barra fija abajo en el celu: total + botón siempre a mano */}
      <div className="barra-movil">
        <span><span className="texto-suave">Total</span> <strong className="precio">{precio(total)}</strong></span>
        <button type="button" className="boton boton-primario" onClick={irARevisar}>Revisar pedido</button>
      </div>

      {/* Confirmación final */}
      <dialog ref={revisar} className="revisar" aria-labelledby="t-revisar" onClose={() => paso === 'revisar' && setPaso('datos')}>
        <div className="revisar-cabeza">
          <h2 id="t-revisar">Revisá tu pedido</h2>
          <button type="button" className="boton-icono" onClick={() => setPaso('datos')} aria-label="Volver a editar"><Icono nombre="cerrar" /></button>
        </div>
        <div className="revisar-cuerpo">
          <Resumen />
          <dl className="revisar-datos">
            <div><dt>Nombre</dt><dd>{datos.nombre}</dd></div>
            <div><dt>Teléfono</dt><dd>{datos.telefono}</dd></div>
            <div>
              <dt>Entrega</dt>
              <dd>{datos.entrega === 'envio' ? `Envío a ${datos.direccion}, ${datos.localidad}` : `Retiro en ${tienda.retiro}`}</dd>
            </div>
            {datos.notas.trim() && <div><dt>Aclaraciones</dt><dd>{datos.notas}</dd></div>}
          </dl>
          <p className="texto-suave revisar-nota">Al tocar el botón se abre WhatsApp con este pedido ya escrito. Te confirmamos stock y forma de pago por ahí.</p>
        </div>
        <div className="revisar-pie">
          <button type="button" className="boton boton-secundario" onClick={() => setPaso('datos')}>Corregir</button>
          <button type="button" className="boton boton-whatsapp boton-grande" onClick={enviar}>
            <Icono nombre="whatsapp" /> Enviar por WhatsApp
          </button>
        </div>
      </dialog>
    </div>
  );
}

function Campo({ id, etiqueta, ayuda, error, children }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {ayuda && !error && <p id={`ayuda-${id}`} className="ayuda">{ayuda}</p>}
      {error && <p id={`error-${id}`} className="error" role="alert">{error}</p>}
    </div>
  );
}
