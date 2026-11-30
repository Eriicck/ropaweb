// Franja amarilla de arriba y portada de la página de inicio
import { useEffect, useState } from 'react';
import Icono from '../Icono.jsx';
import { PROMO, PORTADA, CATEGORIAS } from '../../lib/tienda.js';
import { cloudinaryActivo } from '../../lib/firebase/config.js';
import { Aviso, Campo, useToast } from './ui.jsx';

const MAX_MENSAJES = 4;

// Portada guardada + valores por defecto (misma mezcla que hace la tienda)
function portadaCompleta(guardada = {}) {
  return {
    ...PORTADA,
    ...guardada,
    boton: { ...PORTADA.boton, ...(guardada.boton ?? {}) },
    botonSecundario: { ...PORTADA.botonSecundario, ...(guardada.botonSecundario ?? {}) },
    fotos: Array.isArray(guardada.fotos) && guardada.fotos.length ? guardada.fotos : PORTADA.fotos,
  };
}

export default function Apariencia({ api }) {
  const [config, setConfig] = useState(null);
  const [productos, setProductos] = useState([]);
  const [promo, setPromo] = useState([]);
  const [portada, setPortada] = useState(null);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState('');
  const [subiendo, setSubiendo] = useState(-1);
  const [toast, elementoToast] = useToast();

  useEffect(() => {
    Promise.all([api.leerConfig(), api.leerProductos()])
      .then(([c, p]) => {
        setConfig(c ?? {});
        setProductos(p);
        setPromo(Array.isArray(c?.promo) ? c.promo : PROMO);
        setPortada(portadaCompleta(c?.portada));
      })
      .catch((e) => setError(api.explicarError(e)));
  }, []);

  // Se guarda todo junto (franja + portada) para no pisar una cosa con la otra
  const guardar = async (cual, nuevo) => {
    setGuardando(cual);
    try {
      const siguiente = { ...config, ...nuevo };
      await api.guardarConfig(siguiente);
      setConfig(siguiente);
      toast('Guardado. Tocá "Publicar cambios" en Inicio para verlo en la tienda.');
    } catch (e) { toast(api.explicarError(e), true); }
    setGuardando('');
  };

  // ── Franja ──
  const guardarFranja = (e) => {
    e.preventDefault();
    const limpia = promo.map((t) => t.trim()).filter(Boolean);
    setPromo(limpia);
    guardar('franja', { promo: limpia });
  };
  const moverMensaje = (i, paso) => setPromo((p) => { const n = [...p]; [n[i], n[i + paso]] = [n[i + paso], n[i]]; return n; });

  // ── Portada ──
  const setP = (campo, valor) => setPortada((x) => ({ ...x, [campo]: valor }));
  const setBoton = (cual, campo, valor) => setPortada((x) => ({ ...x, [cual]: { ...x[cual], [campo]: valor } }));
  const setFoto = (i, campo, valor) => setPortada((x) => ({ ...x, fotos: x.fotos.map((f, j) => (j === i ? { ...f, [campo]: valor } : f)) }));
  const moverFoto = (i, paso) => setPortada((x) => { const f = [...x.fotos]; [f[i], f[i + paso]] = [f[i + paso], f[i]]; return { ...x, fotos: f }; });

  const subirFotoPortada = async (i, e) => {
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (!archivo) return;
    setSubiendo(i);
    try { setFoto(i, 'imagen', await api.subirFoto(archivo)); }
    catch (err) { toast(err.message, true); }
    setSubiendo(-1);
  };

  const guardarPortada = (e) => {
    e.preventDefault();
    if (!portada.titulo.trim()) return toast('El título no puede quedar vacío.', true);
    guardar('portada', {
      portada: {
        ...portada,
        antetitulo: portada.antetitulo.trim(),
        titulo: portada.titulo.trim(),
        bajada: portada.bajada.trim(),
        fotos: portada.fotos.map((f) => ({ categoria: f.categoria, imagen: (f.imagen ?? '').trim(), alt: (f.alt ?? '').trim(), producto: f.producto || '' })),
      },
    });
  };

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!portada) return <div className="adm-cargando">Cargando…</div>;

  const palabras = portada.titulo.trim().split(/\s+/);
  const resaltada = palabras.length > 1 ? palabras.at(-1) : '';

  return (
    <>
      <div className="adm-titulo">
        <h1>Portada y franja</h1>
        <p>Lo primero que se ve al entrar a la tienda.</p>
      </div>

      <form className="adm-tarjeta" onSubmit={guardarFranja}>
        <h2>Franja amarilla</h2>
        <p>Mensajes cortos de arriba de todo. En el celu se ve solo el primero. Si borrás todos, la franja no aparece.</p>
        <div className="adm-colores" style={{ marginTop: '1rem' }}>
          {promo.map((t, i) => (
            <div className="adm-agregar" key={i}>
              <input className="input" value={t} maxLength={50} onChange={(e) => setPromo((p) => p.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`Mensaje ${i + 1}`} />
              <button type="button" className="boton-icono" onClick={() => moverMensaje(i, -1)} disabled={i === 0} aria-label="Subir mensaje"><Icono nombre="arriba" /></button>
              <button type="button" className="boton-icono" onClick={() => setPromo((p) => p.filter((_, j) => j !== i))} aria-label="Quitar mensaje"><Icono nombre="tacho" /></button>
            </div>
          ))}
        </div>
        <p style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {promo.length < MAX_MENSAJES && (
            <button type="button" className="boton boton-secundario" onClick={() => setPromo((p) => [...p, ''])}><Icono nombre="mas" /> Agregar mensaje</button>
          )}
          <button type="submit" className="boton boton-primario" disabled={guardando === 'franja'}>{guardando === 'franja' ? 'Guardando…' : 'Guardar franja'}</button>
        </p>
      </form>

      <form className="adm-tarjeta" onSubmit={guardarPortada}>
        <h2>Portada</h2>
        <div className="adm-seccion" style={{ marginTop: '1rem' }}>
          <Campo id="p-ante" etiqueta="Texto chico de arriba">
            <input id="p-ante" className="input" maxLength={40} value={portada.antetitulo} onChange={(e) => setP('antetitulo', e.target.value)} />
          </Campo>
          <Campo id="p-titulo" etiqueta="Título" ayuda={resaltada ? `La última palabra ("${resaltada}") se ve resaltada en amarillo.` : 'Con dos o más palabras, la última se resalta en amarillo.'}>
            <input id="p-titulo" className="input" maxLength={40} value={portada.titulo} onChange={(e) => setP('titulo', e.target.value)} />
          </Campo>
          <Campo id="p-bajada" etiqueta="Descripción corta">
            <textarea id="p-bajada" className="input" rows={2} maxLength={160} value={portada.bajada} onChange={(e) => setP('bajada', e.target.value)} />
          </Campo>
          <div className="adm-dos">
            <Campo id="p-b1t" etiqueta="Botón principal: texto">
              <input id="p-b1t" className="input" maxLength={24} value={portada.boton.texto} onChange={(e) => setBoton('boton', 'texto', e.target.value)} />
            </Campo>
            <Campo id="p-b1l" etiqueta="Botón principal: lleva a">
              <input id="p-b1l" className="input" value={portada.boton.link} onChange={(e) => setBoton('boton', 'link', e.target.value)} />
            </Campo>
            <Campo id="p-b2t" etiqueta="Botón secundario: texto" ayuda="Dejalo vacío para no mostrarlo.">
              <input id="p-b2t" className="input" maxLength={24} value={portada.botonSecundario.texto} onChange={(e) => setBoton('botonSecundario', 'texto', e.target.value)} />
            </Campo>
            <Campo id="p-b2l" etiqueta="Botón secundario: lleva a">
              <input id="p-b2l" className="input" value={portada.botonSecundario.link} onChange={(e) => setBoton('botonSecundario', 'link', e.target.value)} />
            </Campo>
          </div>
        </div>

        <div className="adm-seccion" style={{ marginTop: '1.5rem' }}>
          <h3>Fotos de la portada</h3>
          <p className="texto-suave" style={{ fontSize: 'var(--t-sm)' }}>
            Cada foto lleva a su categoría al tocarla. La primera es la protagonista (la grande en el celu).
            Si no subís una foto propia, se usa la foto de la categoría.
          </p>
          <div className="adm-fotos" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(12rem, 1fr))' }}>
            {portada.fotos.map((f, i) => {
              const cat = CATEGORIAS.find((c) => c.slug === f.categoria);
              const deLaCat = productos.filter((p) => p.categoria === cat?.nombre);
              const respaldo = productos.find((p) => p.slug === f.producto) ?? deLaCat[0];
              const vista = f.imagen || cat?.imagen || respaldo?.fotos?.[0]?.src;
              return (
                <div className="adm-foto" key={i}>
                  <div className="adm-foto-img">
                    {vista ? <img src={vista} alt="" loading="lazy" /> : null}
                    {i === 0 && <span className="etiqueta adm-principal">Protagonista</span>}
                    <div className="adm-foto-botones">
                      <button type="button" onClick={() => moverFoto(i, -1)} disabled={i === 0} aria-label="Mover foto antes"><Icono nombre="izquierda" /></button>
                      <button type="button" onClick={() => moverFoto(i, 1)} disabled={i === portada.fotos.length - 1} aria-label="Mover foto después"><Icono nombre="derecha" /></button>
                      {f.imagen && <button type="button" onClick={() => setFoto(i, 'imagen', '')} aria-label="Quitar foto propia"><Icono nombre="tacho" /></button>}
                    </div>
                  </div>
                  <label className="solo-lectores" htmlFor={`pf-cat-${i}`}>Categoría de la foto {i + 1}</label>
                  <select id={`pf-cat-${i}`} className="input" value={f.categoria} onChange={(e) => { setFoto(i, 'categoria', e.target.value); setFoto(i, 'producto', ''); }}>
                    {CATEGORIAS.map((c) => <option key={c.slug} value={c.slug}>Lleva a: {c.nombre}</option>)}
                  </select>
                  {!cat?.imagen && (
                    <>
                      <label className="solo-lectores" htmlFor={`pf-prod-${i}`}>Producto de respaldo de la foto {i + 1}</label>
                      <select id={`pf-prod-${i}`} className="input" value={f.producto ?? ''} onChange={(e) => setFoto(i, 'producto', e.target.value)}>
                        <option value="">Foto del 1º producto de la categoría</option>
                        {deLaCat.map((p) => <option key={p.id} value={p.slug}>Foto de: {p.nombre}</option>)}
                      </select>
                    </>
                  )}
                  {cloudinaryActivo ? (
                    <label className="boton boton-secundario" style={{ cursor: 'pointer' }}>
                      <Icono nombre="subir" /> {subiendo === i ? 'Subiendo…' : f.imagen ? 'Cambiar foto propia' : 'Subir foto propia'}
                      <input type="file" accept="image/*" className="solo-lectores" onChange={(e) => subirFotoPortada(i, e)} disabled={subiendo >= 0} />
                    </label>
                  ) : (
                    <input className="input" value={f.imagen ?? ''} onChange={(e) => setFoto(i, 'imagen', e.target.value)} placeholder="Link de foto propia (opcional)" aria-label={`Link de foto propia ${i + 1}`} />
                  )}
                  {f.imagen && (
                    <input className="input" value={f.alt ?? ''} onChange={(e) => setFoto(i, 'alt', e.target.value)} placeholder="Qué se ve en la foto" aria-label={`Descripción de la foto ${i + 1}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <p style={{ marginTop: '1.25rem' }}>
          <button type="submit" className="boton boton-primario" disabled={guardando === 'portada' || subiendo >= 0}>
            {guardando === 'portada' ? 'Guardando…' : 'Guardar portada'}
          </button>
        </p>
      </form>
      {elementoToast}
    </>
  );
}
