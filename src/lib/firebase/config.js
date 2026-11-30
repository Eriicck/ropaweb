// ─────────────────────────────────────────────────────────────────────────────
// CONEXIÓN CON FIREBASE Y CLOUDINARY
// Estos datos son públicos (van en la web igual que en GLAM): no son contraseñas.
// La seguridad la ponen las reglas de firestore.rules, no estos valores.
//
// Mientras "apiKey" esté vacío, la tienda usa los archivos de src/data/*.json
// y el panel /admin muestra los pasos para conectarlo.
// ─────────────────────────────────────────────────────────────────────────────
export const firebaseConfig = {
  apiKey: 'AIzaSyAyQNA7bvyi_qTu-WYe6_VPNx9uESkBjv8',
  authDomain: 'ropaweb.firebaseapp.com',
  projectId: 'ropaweb',
  storageBucket: 'ropaweb.firebasestorage.app',
  messagingSenderId: '384198333353',
  appId: '1:384198333353:web:be1a8058bcd29dc6166ab8',
};

// Cloudinary: donde se guardan las fotos que subís desde el panel.
// "cloudName" es el nombre de tu cuenta; "preset" es un preset de subida SIN firmar.
export const cloudinaryConfig = {
  cloudName: '',
  preset: '',
  carpeta: 'street-cult',
};

export const firebaseActivo = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
export const cloudinaryActivo = Boolean(cloudinaryConfig.cloudName && cloudinaryConfig.preset);
