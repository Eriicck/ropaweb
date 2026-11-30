// Franja amarilla de arriba (y más adelante, los textos de la portada)
import { useEffect, useState } from 'react';
import Icono from '../Icono.jsx';
import { PROMO } from '../../lib/tienda.js';
import { Aviso, useToast } from './ui.jsx';

const MAXIMO = 4;

export default function Apariencia({ api }) {
  const [config, setConfig] = useState(null);
  const [promo, setPromo] = useState([]);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [toast, elementoToast] = useToast();

  useEffect(() => {
    api.leerConfig()
      .then((c) => { setConfig(c ?? {}); setPromo(Array.isArray(c?.promo) ? c.promo : PROMO); })
      .catch((e) => setError(api.explicarError(e)));
  }, []);

  const cambiar = (i, v) => setPromo((p) => p.map((t, j) => (j === i ? v : t)));
  const quitar = (i) => setPromo((p) => p.filter((_, j) => j !== i));
  const mover = (i, paso) => setPromo((p) => { const n = [...p]; [n[i], n[i + paso]] = [n[i + paso], n[i]]; return n; });

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      // Se guarda todo junto para no borrar otros datos (por ejemplo, la portada)
      const limpia = promo.map((t) => t.trim()).filter(Boolean);
      await api.guardarConfig({ ...config, promo: limpia });
      setConfig((c) => ({ ...c, promo: limpia }));
      setPromo(limpia);
      toast('Franja guardada. Tocá "Publicar cambios" en Inicio para verla en la tienda.');
    } catch (err) { toast(api.explicarError(err), true); }
    setGuardando(false);
  };

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!config) return <div className="adm-cargando">Cargando…</div>;

  return (
    <>
      <div className="adm-titulo">
        <h1>Portada y franja</h1>
        <p>Lo que se ve arriba de todo en la tienda.</p>
      </div>

      <form className="adm-tarjeta" onSubmit={guardar}>
        <h2>Franja amarilla</h2>
        <p>Mensajes cortos de arriba de todo. En el celu se ve solo el primero. Si borrás todos, la franja no aparece.</p>
        <div className="adm-colores" style={{ marginTop: '1rem' }}>
          {promo.map((t, i) => (
            <div className="adm-agregar" key={i}>
              <input className="input" value={t} maxLength={50} onChange={(e) => cambiar(i, e.target.value)} aria-label={`Mensaje ${i + 1}`} />
              <button type="button" className="boton-icono" onClick={() => mover(i, -1)} disabled={i === 0} aria-label="Subir mensaje"><Icono nombre="arriba" /></button>
              <button type="button" className="boton-icono" onClick={() => quitar(i)} aria-label="Quitar mensaje"><Icono nombre="tacho" /></button>
            </div>
          ))}
        </div>
        <p style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {promo.length < MAXIMO && (
            <button type="button" className="boton boton-secundario" onClick={() => setPromo((p) => [...p, ''])}><Icono nombre="mas" /> Agregar mensaje</button>
          )}
          <button type="submit" className="boton boton-primario" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar franja'}</button>
        </p>
      </form>

      <div className="adm-tarjeta">
        <h2>Portada</h2>
        <p>La portada se está rediseñando. Cuando el diseño nuevo esté listo, sus textos y fotos se van a poder cambiar desde acá.</p>
      </div>
      {elementoToast}
    </>
  );
}
