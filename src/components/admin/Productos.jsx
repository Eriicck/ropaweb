// Lista de productos del panel
import { useEffect, useMemo, useState } from 'react';
import Icono from '../Icono.jsx';
import { CATEGORIAS } from '../../lib/tienda.js';
import { precio } from '../../lib/formato.js';
import { COL } from '../../lib/firebase/cliente.js';
import FormProducto from './FormProducto.jsx';
import { Aviso, useToast } from './ui.jsx';

const stockDe = (p) => Object.values(p.stock ?? {}).reduce((a, b) => a + Number(b || 0), 0);
const FILTROS = {
  todos: { nombre: 'Todos', fn: () => true },
  visibles: { nombre: 'Visibles', fn: (p) => p.visible !== false },
  ocultos: { nombre: 'Ocultos', fn: (p) => p.visible === false },
  ofertas: { nombre: 'En oferta', fn: (p) => p.precioAnterior > p.precio },
  sinStock: { nombre: 'Sin stock', fn: (p) => stockDe(p) === 0 },
};

export default function Productos({ api }) {
  const [productos, setProductos] = useState(null);
  const [error, setError] = useState('');
  const [texto, setTexto] = useState('');
  const [categoria, setCategoria] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const [editando, setEditando] = useState(null); // producto, {} para nuevo, o null
  const [toast, elementoToast] = useToast();

  const cargar = async () => {
    try { setProductos(await api.leerProductos()); } catch (e) { setError(api.explicarError(e)); }
  };
  useEffect(() => { cargar(); }, []);

  const lista = useMemo(() => {
    if (!productos) return [];
    const q = texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    return productos.filter((p) =>
      FILTROS[filtro].fn(p)
      && (!categoria || p.categoria === categoria)
      && (!q || `${p.nombre} ${p.descripcion}`.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().includes(q)));
  }, [productos, texto, categoria, filtro]);
  const puedeOrdenar = !texto && !categoria && filtro === 'todos';

  const alternarVisible = async (p) => {
    try {
      await api.cambiarProducto(p.id, { visible: p.visible === false });
      setProductos((ps) => ps.map((x) => (x.id === p.id ? { ...x, visible: p.visible === false } : x)));
      toast(p.visible === false ? 'Ahora se ve en la tienda' : 'Oculto de la tienda');
    } catch (e) { toast(api.explicarError(e), true); }
  };

  const borrar = async (p) => {
    if (!confirm(`¿Borrar "${p.nombre}"? No se puede deshacer.\n\nSi solo querés que no se vea, usá el ojo para ocultarlo.`)) return;
    try { await api.borrarProducto(p.id); setProductos((ps) => ps.filter((x) => x.id !== p.id)); toast('Producto borrado'); }
    catch (e) { toast(api.explicarError(e), true); }
  };

  const duplicar = (p) => {
    const { id, creado, actualizado, ...resto } = p;
    setEditando({ ...resto, nombre: `${p.nombre} (copia)`, slug: '', visible: false, orden: productos.length });
  };

  const mover = async (indice, paso) => {
    const nuevo = [...productos];
    const destino = indice + paso;
    if (destino < 0 || destino >= nuevo.length) return;
    [nuevo[indice], nuevo[destino]] = [nuevo[destino], nuevo[indice]];
    setProductos(nuevo);
    try { await api.guardarOrden(COL.productos, nuevo.map((p) => p.id)); }
    catch (e) { toast(api.explicarError(e), true); cargar(); }
  };

  const alGuardar = async (mensaje) => { setEditando(null); toast(mensaje); await cargar(); };

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!productos) return <div className="adm-cargando">Cargando productos…</div>;

  return (
    <>
      <div className="adm-titulo">
        <h1>Productos</h1>
        <button type="button" className="boton boton-primario" onClick={() => setEditando({})}><Icono nombre="mas" /> Nuevo producto</button>
        <p>{productos.length} productos · El orden de esta lista es el orden en la tienda. Después de cambiar algo, tocá <strong>Publicar cambios</strong> en Inicio.</p>
      </div>

      <div className="adm-herramientas">
        <label className="solo-lectores" htmlFor="buscar-prod">Buscar producto</label>
        <input id="buscar-prod" type="search" className="input" placeholder="Buscar por nombre…" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <label className="solo-lectores" htmlFor="filtro-cat">Categoría</label>
        <select id="filtro-cat" className="input" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          <option value="">Todas las categorías</option>
          {CATEGORIAS.map((c) => <option key={c.slug} value={c.nombre}>{c.nombre}</option>)}
        </select>
        <label className="solo-lectores" htmlFor="filtro-estado">Mostrar</label>
        <select id="filtro-estado" className="input" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          {Object.entries(FILTROS).map(([k, f]) => <option key={k} value={k}>{f.nombre}</option>)}
        </select>
      </div>

      {lista.length === 0 ? (
        <p className="adm-vacio">{productos.length ? 'Ningún producto coincide con la búsqueda.' : 'Todavía no hay productos. Importalos desde Inicio o creá uno nuevo.'}</p>
      ) : (
        <ul className="adm-lista">
          {lista.map((p) => {
            const indice = productos.indexOf(p);
            const stock = stockDe(p);
            return (
              <li key={p.id} className={`adm-fila${p.visible === false ? ' oculto' : ''}`}>
                <img src={p.fotos?.[0]?.src} alt="" width="56" height="56" loading="lazy" />
                <div className="adm-fila-info">
                  <strong>{p.nombre}</strong>
                  <span>
                    <span className="adm-chip">{p.categoria}</span>
                    {p.precioAnterior > p.precio && <span className="adm-chip adm-chip-oferta">Oferta</span>}
                    {stock === 0 && <span className="adm-chip adm-chip-alerta">Sin stock</span>}
                    {p.visible === false && <span className="adm-chip">Oculto</span>}
                  </span>
                  <span>{precio(p.precio)} · Stock {stock}</span>
                </div>
                <div className="adm-fila-acciones">
                  {puedeOrdenar && (
                    <>
                      <button type="button" className="boton-icono" onClick={() => mover(indice, -1)} disabled={indice === 0} aria-label={`Subir ${p.nombre}`} title="Subir"><Icono nombre="arriba" /></button>
                      <button type="button" className="boton-icono" onClick={() => mover(indice, 1)} disabled={indice === productos.length - 1} aria-label={`Bajar ${p.nombre}`} title="Bajar"><Icono nombre="abajo" /></button>
                    </>
                  )}
                  <button type="button" className="boton-icono" onClick={() => alternarVisible(p)} aria-label={p.visible === false ? `Mostrar ${p.nombre}` : `Ocultar ${p.nombre}`} title={p.visible === false ? 'Mostrar en la tienda' : 'Ocultar de la tienda'}>
                    <Icono nombre={p.visible === false ? 'ojoCerrado' : 'ojo'} />
                  </button>
                  <button type="button" className="boton-icono" onClick={() => duplicar(p)} aria-label={`Duplicar ${p.nombre}`} title="Duplicar"><Icono nombre="copiar" /></button>
                  <button type="button" className="boton-icono" onClick={() => setEditando(p)} aria-label={`Editar ${p.nombre}`} title="Editar"><Icono nombre="editar" /></button>
                  <button type="button" className="boton-icono" onClick={() => borrar(p)} aria-label={`Borrar ${p.nombre}`} title="Borrar"><Icono nombre="tacho" /></button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editando && (
        <FormProducto api={api} producto={editando} otros={productos.filter((x) => x.id !== editando.id)} alCerrar={() => setEditando(null)} alGuardar={alGuardar} />
      )}
      {elementoToast}
    </>
  );
}
