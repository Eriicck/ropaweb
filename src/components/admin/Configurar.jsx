// Se muestra mientras Firebase no está conectado (src/lib/firebase/config.js vacío)
import '../../styles/admin.css';
import { Aviso } from './ui.jsx';

export default function Configurar() {
  return (
    <main className="adm-login">
      <div className="adm-login-caja" style={{ width: 'min(40rem, 100%)' }}>
        <p className="adm-logo">Street<span>Cult</span></p>
        <h1>Falta conectar el panel</h1>
        <Aviso tipo="info">
          La tienda funciona igual con los datos de los archivos. Para editar productos desde acá,
          hay que conectar Firebase (la base de datos) y Cloudinary (las fotos).
        </Aviso>
        <ol className="adm-pasos">
          <li>Crear un proyecto en <strong>console.firebase.google.com</strong> (por ejemplo "street-cult").</li>
          <li>Activar <strong>Authentication → Email/contraseña</strong> y crear tu usuario.</li>
          <li>Activar <strong>Firestore Database</strong>.</li>
          <li>Copiar la configuración web del proyecto en <code>src/lib/firebase/config.js</code>.</li>
          <li>Pegar las reglas de <code>firestore.rules</code> (con tu código de usuario) en Firestore → Reglas.</li>
          <li>En Cloudinary, crear un <em>upload preset</em> sin firmar y completar <code>cloudinaryConfig</code>.</li>
        </ol>
        <a href="/" className="adm-enlace">← Volver a la tienda</a>
      </div>
    </main>
  );
}
