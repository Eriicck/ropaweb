// Ingreso al panel (adaptado de GLAM): email + contraseña, y "olvidé mi contraseña"
import { useState } from 'react';
import Icono from '../Icono.jsx';
import { entrar, recuperarClave, ERRORES_LOGIN } from '../../lib/admin/api.js';
import { Aviso } from './ui.jsx';

export default function Login() {
  const [email, setEmail] = useState('');
  const [clave, setClave] = useState('');
  const [verClave, setVerClave] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  const ingresar = async (e) => {
    e.preventDefault();
    setError(''); setMensaje(''); setCargando(true);
    try {
      await entrar(email, clave); // al entrar, el panel se muestra solo
    } catch (err) {
      setError(ERRORES_LOGIN[err?.code] || 'No pudimos iniciar sesión. Probá de nuevo.');
      setCargando(false);
    }
  };

  // El mensaje es el mismo exista o no la cuenta: así nadie averigua qué emails están registrados
  const olvide = async () => {
    setError(''); setMensaje('');
    if (!email.trim()) { setError('Escribí tu email arriba y volvé a tocar "Olvidé mi contraseña".'); document.getElementById('login-email')?.focus(); return; }
    try { await recuperarClave(email); } catch (err) {
      if (['auth/invalid-email', 'auth/too-many-requests', 'auth/network-request-failed'].includes(err?.code)) { setError(ERRORES_LOGIN[err.code]); return; }
    }
    setMensaje(`Si ${email.trim()} tiene una cuenta, te llegó un correo para crear una contraseña nueva. Revisá también el spam.`);
  };

  return (
    <main className="adm-login">
      <form className="adm-login-caja" onSubmit={ingresar} noValidate>
        <p className="adm-logo">Street<span>Cult</span></p>
        <h1>Panel de la tienda</h1>
        {error && <Aviso tipo="error">{error}</Aviso>}
        {mensaje && <Aviso tipo="ok">{mensaje}</Aviso>}
        <div className="campo">
          <label htmlFor="login-email">Email</label>
          <input id="login-email" type="email" className="input" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="campo">
          <label htmlFor="login-clave">Contraseña</label>
          <div className="adm-clave">
            <input id="login-clave" type={verClave ? 'text' : 'password'} className="input" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} required />
            <button type="button" className="boton-icono" onClick={() => setVerClave((v) => !v)} aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
              <Icono nombre={verClave ? 'ojoCerrado' : 'ojo'} />
            </button>
          </div>
        </div>
        <button type="submit" className="boton boton-primario boton-grande boton-ancho" disabled={cargando}>
          {cargando ? 'Entrando…' : 'Entrar'}
        </button>
        <button type="button" className="adm-enlace" onClick={olvide}>Olvidé mi contraseña</button>
        <a href="/" className="adm-enlace">← Volver a la tienda</a>
      </form>
    </main>
  );
}
