// Inicio del panel: números rápidos, primera importación, publicar y ajustes
import { useEffect, useState } from 'react';
import Icono from '../Icono.jsx';
import productosJson from '../../data/productos.json';
import reelsJson from '../../data/reels.json';
import { PROMO, PORTADA } from '../../lib/tienda.js';
import { Aviso, Campo, useToast } from './ui.jsx';

export default function Inicio({ api, ir, alContarNuevos }) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');
  const [hook, setHook] = useState('');
  const [ocupado, setOcupado] = useState('');
  const [toast, elementoToast] = useToast();

  const cargar = async () => {
    setError('');
    try {
      const [productos, pedidos, ajustes] = await Promise.all([api.leerProductos(), api.leerPedidos(), api.leerAjustes()]);
      setDatos({ productos, pedidos });
      setHook(ajustes.buildHook ?? '');
      alContarNuevos(pedidos.filter((p) => p.estado === 'nuevo').length);
    } catch (e) { setError(api.explicarError(e)); }
  };
  useEffect(() => { cargar(); }, []);

  const importar = async () => {
    if (!confirm(`Se van a copiar ${productosJson.length} productos y ${reelsJson.length} reels a Firebase. ¿Seguimos?`)) return;
    setOcupado('importar');
    try {
      await api.importarDatosIniciales({ productos: productosJson, reels: reelsJson, config: { promo: PROMO, portada: PORTADA } });
      toast('Listo: productos importados');
      await cargar();
    } catch (e) { toast(api.explicarError(e), true); }
    setOcupado('');
  };

  const publicar = async () => {
    setOcupado('publicar');
    try {
      await api.publicar(hook);
      toast('Publicando… en 1 o 2 minutos se ve en la tienda');
    } catch (e) { toast(e.message, true); }
    setOcupado('');
  };

  const guardarHook = async (e) => {
    e.preventDefault();
    setOcupado('hook');
    try { await api.guardarAjustes({ buildHook: hook.trim() }); toast('Ajustes guardados'); }
    catch (err) { toast(api.explicarError(err), true); }
    setOcupado('');
  };

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!datos) return <div className="adm-cargando">Cargando…</div>;

  const { productos, pedidos } = datos;
  const sinStock = productos.filter((p) => Object.values(p.stock ?? {}).reduce((a, b) => a + Number(b || 0), 0) === 0);
  const ofertas = productos.filter((p) => p.precioAnterior && p.precioAnterior > p.precio);
  const nuevos = pedidos.filter((p) => p.estado === 'nuevo');

  return (
    <>
      <div className="adm-titulo"><h1>Inicio</h1></div>

      {productos.length === 0 && (
        <div className="adm-tarjeta">
          <h2>Primer paso: traer los productos actuales</h2>
          <p>La base de datos está vacía. Copiá a Firebase los {productosJson.length} productos, los reels y la portada que hoy tiene la tienda, y después los editás desde acá.</p>
          <p style={{ marginTop: '1rem' }}>
            <button type="button" className="boton boton-primario" onClick={importar} disabled={ocupado === 'importar'}>
              <Icono nombre="subir" /> {ocupado === 'importar' ? 'Importando…' : 'Importar datos actuales'}
            </button>
          </p>
        </div>
      )}

      <div className="adm-numeros">
        <button type="button" className="adm-numero" onClick={() => ir('productos')} style={{ textAlign: 'left', cursor: 'pointer' }}>
          <strong>{productos.length}</strong><span>Productos</span>
        </button>
        <button type="button" className="adm-numero" onClick={() => ir('pedidos')} style={{ textAlign: 'left', cursor: 'pointer' }}>
          <strong>{nuevos.length}</strong><span>Pedidos nuevos</span>
        </button>
        <div className="adm-numero"><strong>{ofertas.length}</strong><span>En oferta</span></div>
        <div className="adm-numero"><strong style={{ color: sinStock.length ? 'var(--peligro)' : undefined }}>{sinStock.length}</strong><span>Sin stock</span></div>
      </div>

      <div className="adm-tarjeta">
        <h2>Publicar cambios en la tienda</h2>
        <p>Los cambios de productos, reels y portada quedan guardados al instante, pero la tienda se actualiza cuando tocás este botón (tarda 1 o 2 minutos). Así podés cargar varias cosas y publicar todo junto.</p>
        <p style={{ marginTop: '1rem' }}>
          <button type="button" className="boton boton-primario boton-grande" onClick={publicar} disabled={ocupado === 'publicar' || !hook}>
            <Icono nombre="cohete" /> {ocupado === 'publicar' ? 'Enviando…' : 'Publicar cambios'}
          </button>
        </p>
        {!hook && <p style={{ marginTop: '0.75rem' }}><Icono nombre="alerta" tamano={14} /> Primero pegá el link de publicación de Netlify en Ajustes (abajo).</p>}
      </div>

      {sinStock.length > 0 && (
        <div className="adm-tarjeta">
          <h2>Productos sin stock</h2>
          <p>{sinStock.map((p) => p.nombre).join(', ')}</p>
        </div>
      )}

      <form className="adm-tarjeta" onSubmit={guardarHook}>
        <h2>Ajustes</h2>
        <Campo id="hook" etiqueta="Link de publicación de Netlify (build hook)" ayuda="En Netlify: Site configuration → Build & deploy → Build hooks → Add build hook. Solo vos lo ves.">
          <input id="hook" className="input" type="url" placeholder="https://api.netlify.com/build_hooks/…" value={hook} onChange={(e) => setHook(e.target.value)} />
        </Campo>
        <p style={{ marginTop: '0.75rem' }}>
          <button type="submit" className="boton boton-secundario" disabled={ocupado === 'hook'}>Guardar ajustes</button>
        </p>
      </form>
      {elementoToast}
    </>
  );
}
