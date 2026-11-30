// Reels de YouTube que se ven en la sección "Inspirate" del inicio
import { useCallback, useEffect, useState } from 'react';
import Icono from '../Icono.jsx';
import { idDeYoutube } from '../../lib/reels.js';
import { COL } from '../../lib/firebase/cliente.js';
import { Aviso, Campo, Hoja, Interruptor, useToast } from './ui.jsx';

const miniatura = (url) => {
  const id = idDeYoutube(url);
  return id ? `https://i.ytimg.com/vi/${id}/oar2.jpg` : null;
};

export default function Reels({ api }) {
  const [reels, setReels] = useState(null);
  const [productos, setProductos] = useState([]);
  const [error, setError] = useState('');
  const [editando, setEditando] = useState(null);
  const [toast, elementoToast] = useToast();

  const cargar = async () => {
    setError('');
    try {
      const [r, p] = await Promise.all([api.leerReels(), api.leerProductos()]);
      setReels(r); setProductos(p);
    } catch (e) { setError(api.explicarError(e)); }
  };
  useEffect(() => { cargar(); }, []);

  const mover = async (i, paso) => {
    const nueva = [...reels];
    [nueva[i], nueva[i + paso]] = [nueva[i + paso], nueva[i]];
    setReels(nueva);
    try { await api.guardarOrden(COL.reels, nueva.map((r) => r.id)); }
    catch (e) { toast(api.explicarError(e), true); cargar(); }
  };

  const alternar = async (r) => {
    try {
      await api.guardarReel({ ...r, activo: r.activo === false });
      setReels((rs) => rs.map((x) => (x.id === r.id ? { ...x, activo: r.activo === false } : x)));
    } catch (e) { toast(api.explicarError(e), true); }
  };

  const borrar = async (r) => {
    if (!confirm(`¿Borrar el reel "${r.titulo}"?`)) return;
    try { await api.borrarReel(r.id); setReels((rs) => rs.filter((x) => x.id !== r.id)); toast('Reel borrado'); }
    catch (e) { toast(api.explicarError(e), true); }
  };

  const alGuardar = async () => { setEditando(null); toast('Reel guardado'); await cargar(); };
  const nombreProducto = (slug) => productos.find((p) => p.slug === slug)?.nombre;

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!reels) return <div className="adm-cargando">Cargando reels…</div>;

  return (
    <>
      <div className="adm-titulo">
        <h1>Reels</h1>
        <button type="button" className="boton boton-primario" onClick={() => setEditando({ activo: true })}><Icono nombre="mas" /> Nuevo reel</button>
        <p>Videos de YouTube (Shorts) que aparecen en "Inspirate". Conviene que sean videos de la marca. Después de cambiar algo, tocá <strong>Publicar cambios</strong> en Inicio.</p>
      </div>

      {reels.length === 0 ? (
        <p className="adm-vacio">No hay reels. Si la sección queda vacía, no se muestra en la tienda.</p>
      ) : (
        <ul className="adm-lista">
          {reels.map((r, i) => (
            <li key={r.id} className={`adm-fila${r.activo === false ? ' oculto' : ''}`}>
              <img src={miniatura(r.url) ?? '/favicon.svg'} alt="" width="56" height="56" loading="lazy" />
              <div className="adm-fila-info">
                <strong>{r.titulo || 'Sin título'}</strong>
                <span>{r.producto ? `Lleva a: ${nombreProducto(r.producto) ?? r.producto}` : 'Sin producto'}{r.activo === false ? ' · Oculto' : ''}</span>
              </div>
              <div className="adm-fila-acciones">
                <button type="button" className="boton-icono" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir ${r.titulo}`} title="Subir"><Icono nombre="arriba" /></button>
                <button type="button" className="boton-icono" onClick={() => mover(i, 1)} disabled={i === reels.length - 1} aria-label={`Bajar ${r.titulo}`} title="Bajar"><Icono nombre="abajo" /></button>
                <button type="button" className="boton-icono" onClick={() => alternar(r)} aria-label={r.activo === false ? `Mostrar ${r.titulo}` : `Ocultar ${r.titulo}`} title={r.activo === false ? 'Mostrar' : 'Ocultar'}>
                  <Icono nombre={r.activo === false ? 'ojoCerrado' : 'ojo'} />
                </button>
                <button type="button" className="boton-icono" onClick={() => setEditando(r)} aria-label={`Editar ${r.titulo}`} title="Editar"><Icono nombre="editar" /></button>
                <button type="button" className="boton-icono" onClick={() => borrar(r)} aria-label={`Borrar ${r.titulo}`} title="Borrar"><Icono nombre="tacho" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editando && <FormReel api={api} reel={editando} productos={productos} orden={reels.length} alCerrar={() => setEditando(null)} alGuardar={alGuardar} />}
      {elementoToast}
    </>
  );
}

function FormReel({ api, reel, productos, orden, alCerrar, alGuardar }) {
  const [r, setR] = useState({ url: '', titulo: '', producto: '', activo: true, ...reel });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const cerrar = useCallback(() => alCerrar(), [alCerrar]);
  const set = (k, v) => setR((x) => ({ ...x, [k]: v }));
  const mini = miniatura(r.url);

  const guardar = async () => {
    if (!idDeYoutube(r.url)) return setError('El link no parece de YouTube. Copiá el link del Short (youtube.com/shorts/…) o del video.');
    if (!r.titulo.trim()) return setError('Escribí un título corto.');
    setGuardando(true);
    try {
      await api.guardarReel({ ...r, titulo: r.titulo.trim(), producto: r.producto || null, orden: r.orden ?? orden });
      alGuardar();
    } catch (e) { setError(api.explicarError(e)); setGuardando(false); }
  };

  return (
    <Hoja
      titulo={reel.id ? 'Editar reel' : 'Nuevo reel'}
      alCerrar={cerrar}
      pie={(
        <>
          <button type="button" className="boton boton-secundario" onClick={cerrar}>Cancelar</button>
          <button type="button" className="boton boton-primario" onClick={guardar} disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
        </>
      )}
    >
      {error && <Aviso tipo="error">{error}</Aviso>}
      <section className="adm-seccion">
        <Campo id="r-url" etiqueta="Link de YouTube" ayuda="Ej: https://www.youtube.com/shorts/zS0qn0_WjY8">
          <input id="r-url" className="input" type="url" value={r.url} onChange={(e) => set('url', e.target.value)} />
        </Campo>
        {mini && <img src={mini} alt="Vista previa del video" style={{ width: '9rem', aspectRatio: '9 / 16', objectFit: 'cover', borderRadius: '0.75rem', background: '#000' }} />}
        <Campo id="r-titulo" etiqueta="Título (aparece sobre el video)">
          <input id="r-titulo" className="input" maxLength={60} value={r.titulo} onChange={(e) => set('titulo', e.target.value)} />
        </Campo>
        <Campo id="r-prod" etiqueta="Producto relacionado (opcional)" ayuda='Debajo del video aparece "Ver …" con link a ese producto.'>
          <select id="r-prod" className="input" value={r.producto ?? ''} onChange={(e) => set('producto', e.target.value)}>
            <option value="">Ninguno</option>
            {productos.map((p) => <option key={p.id} value={p.slug}>{p.nombre}</option>)}
          </select>
        </Campo>
        <Interruptor valor={r.activo !== false} alCambiar={(v) => set('activo', v)} etiqueta="Visible en la tienda" />
      </section>
    </Hoja>
  );
}
