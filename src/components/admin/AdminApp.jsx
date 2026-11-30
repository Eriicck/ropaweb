// Panel /admin: revisa la sesión y muestra cada sección
import { useEffect, useState } from 'react';
import '../../styles/admin.css';
import Icono from '../Icono.jsx';
import { firebaseActivo } from '../../lib/firebase/config.js';
import Configurar from './Configurar.jsx';

const SECCIONES = [
  { id: 'inicio', nombre: 'Inicio', icono: 'casa' },
  { id: 'productos', nombre: 'Productos', icono: 'caja' },
  { id: 'pedidos', nombre: 'Pedidos', icono: 'recibo' },
  { id: 'reels', nombre: 'Reels', icono: 'play' },
  { id: 'apariencia', nombre: 'Portada y franja', icono: 'paleta' },
];

export default function AdminApp() {
  // Sin Firebase configurado: se muestran los pasos para conectarlo
  if (!firebaseActivo) return <Configurar />;
  return <ConSesion />;
}

function ConSesion() {
  const [estado, setEstado] = useState({ cargando: true, usuario: null, api: null, vistas: null });

  // Firebase y las secciones se cargan recién acá, así el panel abre rápido
  useEffect(() => {
    let cancelar;
    Promise.all([import('../../lib/admin/api.js'), import('./Secciones.jsx'), import('./Login.jsx')]).then(([api, vistas, login]) => {
      cancelar = api.escucharSesion((usuario) => setEstado({ cargando: false, usuario, api, vistas: { ...vistas, Login: login.default } }));
    });
    return () => cancelar?.();
  }, []);

  if (estado.cargando) return <div className="adm-cargando">Cargando panel…</div>;
  if (!estado.usuario) return <estado.vistas.Login />;
  return <Panel usuario={estado.usuario} api={estado.api} vistas={estado.vistas} />;
}

function Panel({ usuario, api, vistas }) {
  const [seccion, setSeccion] = useState(() => (typeof location !== 'undefined' && location.hash.slice(1)) || 'inicio');
  const [nuevos, setNuevos] = useState(0);

  useEffect(() => {
    const alCambiarHash = () => setSeccion(location.hash.slice(1) || 'inicio');
    window.addEventListener('hashchange', alCambiarHash);
    return () => window.removeEventListener('hashchange', alCambiarHash);
  }, []);

  const ir = (id) => { location.hash = id; setSeccion(id); window.scrollTo(0, 0); };
  const Vista = { inicio: vistas.Inicio, productos: vistas.Productos, pedidos: vistas.Pedidos, reels: vistas.Reels, apariencia: vistas.Apariencia }[seccion] ?? vistas.Inicio;

  return (
    <div className="adm">
      <header className="adm-barra">
        <a href="#inicio" className="adm-logo" onClick={() => ir('inicio')}>Street<span>Cult</span><small>Panel</small></a>
        <div className="adm-barra-acciones">
          <span className="adm-usuario">{usuario.email}</span>
          <a href="/" target="_blank" rel="noopener" className="boton-icono" aria-label="Ver la tienda" title="Ver la tienda"><Icono nombre="externo" /></a>
          <button type="button" className="boton-icono" onClick={() => api.salir()} aria-label="Cerrar sesión" title="Cerrar sesión"><Icono nombre="salir" /></button>
        </div>
      </header>
      <div className="adm-cuerpo">
        <nav className="adm-nav" aria-label="Secciones del panel">
          {SECCIONES.map((s) => (
            <button key={s.id} type="button" aria-current={seccion === s.id ? 'page' : undefined} onClick={() => ir(s.id)}>
              <Icono nombre={s.icono} tamano={18} /> {s.nombre}
              {s.id === 'pedidos' && nuevos > 0 && <span className="adm-burbuja">{nuevos}</span>}
            </button>
          ))}
        </nav>
        <main className="adm-main">
          <Vista api={api} ir={ir} alContarNuevos={setNuevos} />
        </main>
      </div>
    </div>
  );
}
