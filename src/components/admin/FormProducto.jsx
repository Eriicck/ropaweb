// Formulario para crear o editar un producto
import { useCallback, useState } from 'react';
import Icono from '../Icono.jsx';
import { CATEGORIAS } from '../../lib/tienda.js';
import { cloudinaryActivo } from '../../lib/firebase/config.js';
import { Aviso, Campo, Hoja, Interruptor } from './ui.jsx';

const TIPOS = [
  { id: 'superior', nombre: 'Superior (remeras, buzos, camperas)' },
  { id: 'inferior', nombre: 'Inferior (pantalones, jeans, shorts)' },
  { id: 'calzado', nombre: 'Calzado' },
  { id: 'accesorios', nombre: 'Accesorios' },
];
const TALLES_SUGERIDOS = {
  superior: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  inferior: ['34', '36', '38', '40', '42', '44', '46'],
  calzado: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'],
  accesorios: ['Único', 'S/M', 'L/XL'],
  ninos: ['2', '4', '6', '8', '10', '12', '14', '16'],
};
const COLORES_SUGERIDOS = [
  { nombre: 'Negro', hex: '#111111' }, { nombre: 'Blanco', hex: '#f4f4f4' }, { nombre: 'Gris', hex: '#8a8a8a' },
  { nombre: 'Azul marino', hex: '#1f2a44' }, { nombre: 'Azul', hex: '#3d5a80' }, { nombre: 'Beige', hex: '#d8c7a8' },
  { nombre: 'Verde oliva', hex: '#5b5e3a' }, { nombre: 'Amarillo', hex: '#f5c518' }, { nombre: 'Rojo', hex: '#c0392b' },
];
const VACIO = {
  nombre: '', slug: '', categoria: CATEGORIAS[0].nombre, tipo: 'superior', descripcion: '',
  precio: '', precioAnterior: '', talles: [], stock: {}, colores: [], fotos: [], visible: true,
};

export default function FormProducto({ api, producto, otros, alCerrar, alGuardar }) {
  const nuevo = !producto.id;
  const [p, setP] = useState(() => ({ ...VACIO, ...producto, stock: { ...(producto.stock ?? {}) } }));
  const [slugManual, setSlugManual] = useState(Boolean(producto.slug));
  const [errores, setErrores] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [subiendo, setSubiendo] = useState(0);
  const [nuevoTalle, setNuevoTalle] = useState('');
  const [linkFoto, setLinkFoto] = useState('');

  const set = (campo, valor) => setP((x) => ({ ...x, [campo]: valor }));
  const cerrar = useCallback(() => alCerrar(), [alCerrar]);

  // ── Nombre y link ──
  const cambiarNombre = (nombre) => setP((x) => ({ ...x, nombre, slug: slugManual ? x.slug : api.slugDe(nombre) }));

  // ── Talles ──
  const agregarTalle = (t) => {
    const talle = String(t).trim().toUpperCase().replace('ÚNICO', 'Único');
    if (!talle || p.talles.includes(talle)) return;
    setP((x) => ({ ...x, talles: [...x.talles, talle], stock: { ...x.stock, [talle]: x.stock[talle] ?? 0 } }));
    setNuevoTalle('');
  };
  const quitarTalle = (t) => setP((x) => {
    const { [t]: _, ...stock } = x.stock;
    return { ...x, talles: x.talles.filter((y) => y !== t), stock };
  });
  const cambiarStock = (t, v) => setP((x) => ({ ...x, stock: { ...x.stock, [t]: Math.max(0, parseInt(v, 10) || 0) } }));
  const sugeridos = TALLES_SUGERIDOS[p.categoria === 'Niños' ? 'ninos' : p.tipo] ?? [];

  // ── Colores ──
  const agregarColor = (c = { nombre: '', hex: '#111111' }) => {
    if (c.nombre && p.colores.some((x) => x.nombre === c.nombre)) return;
    set('colores', [...p.colores, c]);
  };
  const cambiarColor = (i, campo, v) => set('colores', p.colores.map((c, j) => (j === i ? { ...c, [campo]: v } : c)));
  const quitarColor = (i) => set('colores', p.colores.filter((_, j) => j !== i));

  // ── Fotos ──
  const subir = async (e) => {
    const archivos = [...e.target.files];
    e.target.value = '';
    setSubiendo(archivos.length);
    for (const archivo of archivos) {
      try {
        const src = await api.subirFoto(archivo);
        setP((x) => ({ ...x, fotos: [...x.fotos, { src, alt: x.nombre }] }));
      } catch (err) { setErrores([`No se pudo subir ${archivo.name}: ${err.message}`]); }
      setSubiendo((n) => n - 1);
    }
  };
  const agregarLink = () => {
    const src = linkFoto.trim();
    if (!/^(https:\/\/|\/)/.test(src)) return setErrores(['El link de la foto tiene que empezar con https:// o con /img/…']);
    set('fotos', [...p.fotos, { src, alt: p.nombre }]);
    setLinkFoto('');
  };
  const moverFoto = (i, paso) => {
    const f = [...p.fotos];
    [f[i], f[i + paso]] = [f[i + paso], f[i]];
    set('fotos', f);
  };
  const cambiarAlt = (i, alt) => set('fotos', p.fotos.map((f, j) => (j === i ? { ...f, alt } : f)));
  const quitarFoto = (i) => set('fotos', p.fotos.filter((_, j) => j !== i));

  // ── Guardar ──
  const validar = () => {
    const e = [];
    if (!p.nombre.trim()) e.push('Falta el nombre.');
    if (!p.slug) e.push('Falta el link del producto.');
    else if (otros.some((o) => o.slug === p.slug)) e.push(`Ya hay otro producto con el link "${p.slug}". Cambiá el nombre o el link.`);
    if (!(Number(p.precio) > 0)) e.push('El precio tiene que ser mayor a 0.');
    if (p.precioAnterior && Number(p.precioAnterior) <= Number(p.precio)) e.push('El precio anterior (oferta) tiene que ser mayor al precio actual.');
    if (p.talles.length === 0) e.push('Agregá al menos un talle.');
    if (p.colores.length === 0) e.push('Agregá al menos un color.');
    if (p.colores.some((c) => !c.nombre.trim())) e.push('Hay un color sin nombre.');
    if (p.fotos.length === 0) e.push('Agregá al menos una foto.');
    setErrores(e);
    return e.length === 0;
  };

  const guardar = async () => {
    if (!validar()) { document.querySelector('.adm-hoja-caja')?.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    setGuardando(true);
    try {
      await api.guardarProducto({
        ...p,
        nombre: p.nombre.trim(),
        descripcion: p.descripcion.trim(),
        precio: Number(p.precio),
        precioAnterior: p.precioAnterior ? Number(p.precioAnterior) : null,
        colores: p.colores.map((c) => ({ nombre: c.nombre.trim(), hex: c.hex })),
        fotos: p.fotos.map((f) => ({ src: f.src, alt: (f.alt || p.nombre).trim() })),
        orden: p.orden ?? otros.length,
      });
      alGuardar(nuevo ? 'Producto creado' : 'Cambios guardados');
    } catch (err) {
      setErrores([api.explicarError(err)]);
      setGuardando(false);
    }
  };

  const descuento = p.precioAnterior && Number(p.precioAnterior) > Number(p.precio) && Number(p.precio) > 0
    ? Math.round((1 - p.precio / p.precioAnterior) * 100) : 0;

  return (
    <Hoja
      titulo={nuevo ? 'Nuevo producto' : `Editar: ${producto.nombre}`}
      alCerrar={cerrar}
      pie={(
        <>
          <button type="button" className="boton boton-secundario" onClick={cerrar}>Cancelar</button>
          <button type="button" className="boton boton-primario" onClick={guardar} disabled={guardando || subiendo > 0}>
            {guardando ? 'Guardando…' : subiendo > 0 ? 'Subiendo fotos…' : 'Guardar'}
          </button>
        </>
      )}
    >
      {errores.length > 0 && (
        <Aviso tipo="error"><ul style={{ margin: 0, paddingLeft: '1rem' }}>{errores.map((e) => <li key={e}>{e}</li>)}</ul></Aviso>
      )}

      <section className="adm-seccion">
        <h3>Fotos</h3>
        <p className="texto-suave" style={{ fontSize: 'var(--t-sm)' }}>La primera es la principal. Debajo de cada foto, describí qué se ve (ayuda a Google y a personas ciegas).</p>
        <div className="adm-fotos">
          {p.fotos.map((f, i) => (
            <div className="adm-foto" key={f.src + i}>
              <div className="adm-foto-img">
                <img src={f.src} alt="" loading="lazy" />
                {i === 0 && <span className="etiqueta adm-principal">Principal</span>}
                <div className="adm-foto-botones">
                  <button type="button" onClick={() => moverFoto(i, -1)} disabled={i === 0} aria-label="Mover foto a la izquierda"><Icono nombre="izquierda" /></button>
                  <button type="button" onClick={() => moverFoto(i, 1)} disabled={i === p.fotos.length - 1} aria-label="Mover foto a la derecha"><Icono nombre="derecha" /></button>
                  <button type="button" onClick={() => quitarFoto(i)} aria-label="Quitar foto"><Icono nombre="tacho" /></button>
                </div>
              </div>
              <input className="input" value={f.alt} onChange={(e) => cambiarAlt(i, e.target.value)} placeholder="Qué se ve en la foto" aria-label={`Descripción de la foto ${i + 1}`} />
            </div>
          ))}
          {cloudinaryActivo && (
            <label className="adm-subir">
              <Icono nombre="subir" />
              {subiendo > 0 ? `Subiendo ${subiendo}…` : 'Subir fotos'}
              <input type="file" accept="image/*" multiple onChange={subir} disabled={subiendo > 0} />
            </label>
          )}
        </div>
        {!cloudinaryActivo && <Aviso tipo="alerta">Para subir fotos desde el celu o la PC falta configurar Cloudinary. Mientras tanto podés pegar el link de una foto.</Aviso>}
        <div className="adm-agregar">
          <input className="input" value={linkFoto} onChange={(e) => setLinkFoto(e.target.value)} placeholder="O pegá el link de una foto (https://… o /img/…)" aria-label="Link de una foto" />
          <button type="button" className="boton boton-secundario" onClick={agregarLink} disabled={!linkFoto.trim()}>Agregar</button>
        </div>
      </section>

      <section className="adm-seccion">
        <h3>Datos</h3>
        <Campo id="f-nombre" etiqueta="Nombre">
          <input id="f-nombre" className="input" value={p.nombre} onChange={(e) => cambiarNombre(e.target.value)} />
        </Campo>
        <Campo id="f-slug" etiqueta="Link del producto" ayuda={`Se ve así: /producto/${p.slug || 'nombre-del-producto'}. Si ya lo compartiste, mejor no cambiarlo.`}>
          <input id="f-slug" className="input" value={p.slug} onChange={(e) => { setSlugManual(true); set('slug', api.slugDe(e.target.value)); }} />
        </Campo>
        <div className="adm-dos">
          <Campo id="f-cat" etiqueta="Categoría">
            <select id="f-cat" className="input" value={p.categoria} onChange={(e) => set('categoria', e.target.value)}>
              {CATEGORIAS.map((c) => <option key={c.slug} value={c.nombre}>{c.nombre}</option>)}
            </select>
          </Campo>
          <Campo id="f-tipo" etiqueta="Tipo (para la guía de talles)">
            <select id="f-tipo" className="input" value={p.tipo} onChange={(e) => set('tipo', e.target.value)}>
              {TIPOS.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
            </select>
          </Campo>
        </div>
        <Campo id="f-desc" etiqueta="Descripción">
          <textarea id="f-desc" className="input" rows={3} value={p.descripcion} onChange={(e) => set('descripcion', e.target.value)} />
        </Campo>
        <Interruptor valor={p.visible !== false} alCambiar={(v) => set('visible', v)} etiqueta="Visible en la tienda" />
      </section>

      <section className="adm-seccion">
        <h3>Precio</h3>
        <div className="adm-dos">
          <Campo id="f-precio" etiqueta="Precio ($)">
            <input id="f-precio" className="input" type="number" inputMode="numeric" min="0" step="100" value={p.precio} onChange={(e) => set('precio', e.target.value)} />
          </Campo>
          <Campo id="f-antes" etiqueta="Precio antes (solo si está en oferta)" ayuda={descuento ? `Se muestra como oferta: −${descuento}%` : 'Dejalo vacío si no está en oferta.'}>
            <input id="f-antes" className="input" type="number" inputMode="numeric" min="0" step="100" value={p.precioAnterior ?? ''} onChange={(e) => set('precioAnterior', e.target.value)} />
          </Campo>
        </div>
      </section>

      <section className="adm-seccion">
        <h3>Talles y stock</h3>
        {p.talles.length > 0 && (
          <div className="adm-talles">
            {p.talles.map((t) => (
              <div className="adm-talle" key={t}>
                <strong>{t}</strong>
                <button type="button" className="boton-icono" onClick={() => quitarTalle(t)} aria-label={`Quitar talle ${t}`}><Icono nombre="cerrar" /></button>
                <input className="input" type="number" inputMode="numeric" min="0" value={p.stock[t] ?? 0} onChange={(e) => cambiarStock(t, e.target.value)} aria-label={`Stock del talle ${t}`} />
              </div>
            ))}
          </div>
        )}
        <div className="adm-sugerencias" aria-label="Talles sugeridos">
          {sugeridos.filter((t) => !p.talles.includes(t)).map((t) => (
            <button key={t} type="button" className="chip" onClick={() => agregarTalle(t)}>+ {t}</button>
          ))}
        </div>
        <div className="adm-agregar">
          <input className="input" value={nuevoTalle} onChange={(e) => setNuevoTalle(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); agregarTalle(nuevoTalle); } }} placeholder="Otro talle (ej: 3XL)" aria-label="Agregar otro talle" />
          <button type="button" className="boton boton-secundario" onClick={() => agregarTalle(nuevoTalle)} disabled={!nuevoTalle.trim()}>Agregar</button>
        </div>
      </section>

      <section className="adm-seccion">
        <h3>Colores</h3>
        <div className="adm-colores">
          {p.colores.map((c, i) => (
            <div className="adm-color" key={i}>
              <input type="color" value={c.hex} onChange={(e) => cambiarColor(i, 'hex', e.target.value)} aria-label={`Muestra del color ${c.nombre || i + 1}`} />
              <input className="input" value={c.nombre} onChange={(e) => cambiarColor(i, 'nombre', e.target.value)} placeholder="Nombre del color" aria-label="Nombre del color" />
              <button type="button" className="boton-icono" onClick={() => quitarColor(i)} aria-label={`Quitar color ${c.nombre}`}><Icono nombre="tacho" /></button>
            </div>
          ))}
        </div>
        <div className="adm-sugerencias" aria-label="Colores sugeridos">
          {COLORES_SUGERIDOS.filter((c) => !p.colores.some((x) => x.nombre === c.nombre)).map((c) => (
            <button key={c.nombre} type="button" className="chip" onClick={() => agregarColor(c)}>
              <span className="muestra" style={{ background: c.hex, width: '0.875rem', height: '0.875rem', marginRight: '0.375rem' }} aria-hidden="true" />{c.nombre}
            </button>
          ))}
          <button type="button" className="chip" onClick={() => agregarColor()}>+ Otro color</button>
        </div>
      </section>
    </Hoja>
  );
}
