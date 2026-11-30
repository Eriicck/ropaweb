// Datos generales de la tienda. Si cambia el WhatsApp o el texto de la cinta, se cambia acá.
export const TIENDA = {
  nombre: 'Street Cult',
  descripcion: 'Ropa urbana técnica para el día a día. Envíos a todo el país y retiro en Palermo.',
  whatsapp: '5491124952866',
  envioGratisDesde: 100000,
  retiro: 'Local en Palermo, CABA',
  instagram: 'https://www.instagram.com/', // ← poné acá tu cuenta (ej. https://www.instagram.com/streetcult) y aparece el ícono en el pie
};

// "slug" = cómo aparece la categoría en el link (sin tildes ni eñes)
// "imagen": foto propia de la categoría (vertical 4:5). Se usa en "Comprá por categoría"
// y en la portada si en el panel no cargaste otra foto para esa categoría.
export const CATEGORIAS = [
  { nombre: 'Hombres', slug: 'hombres', imagen: '/img/categorias/hombres.webp', alt: 'Chico con buzo negro con capucha, jean negro holgado y zapatillas blancas y negras, en una plaza de hormigón' },
  { nombre: 'Mujer', slug: 'mujer', imagen: '/img/categorias/mujer.webp', alt: 'Chica con campera beige, top negro, jean negro ancho y zapatillas blancas y negras, en una plaza de hormigón' },
  { nombre: 'Niños', slug: 'ninos', imagen: '/img/categorias/ninos.webp', alt: 'Nene con buzo negro y pantalón cargo y nena con buzo beige y jean negro, sonriendo abrazados' },
  { nombre: 'Accesorios', slug: 'accesorios', imagen: '/img/categorias/accesorios.webp', alt: 'Mochila negra de cuero, gorra negra, reloj plateado, zapatillas grises y cadena sobre un banco de hormigón' },
];

export const PRODUCTOS_POR_PAGINA = 8;

// Franja de arriba de todo. En el celu se ve solo el primer mensaje. Lista vacía [] = sin franja.
export const PROMO = ['Envío gratis desde $100.000', '3 cuotas sin interés', 'Cambios sin cargo'];

// Portada de la página de inicio.
// "titulo": la última palabra va resaltada en amarillo.
// "fotos": cada foto lleva a su categoría (slug de CATEGORIAS).
//   - La 1ª es la PROTAGONISTA: la grande en PC y la única en el celu.
//   - "imagen": foto propia para la portada (ej. '/img/portada/mujer.jpg', vertical 4:5, mínimo 1200×1500).
//     Si queda vacía, se usa la foto del producto indicado en "producto" (o el primero de esa categoría).
//   - "alt": qué se ve en la foto (para Google y personas ciegas).
export const PORTADA = {
  antetitulo: 'Nueva colección',
  titulo: 'Urban Evolution',
  bajada: 'Ropa técnica para moverte por la ciudad. Elegís, pedís por WhatsApp y te lo llevamos.',
  boton: { texto: 'Comprar ahora', link: '/tienda/todos' },
  botonSecundario: { texto: 'Ver ofertas', link: '/#ofertas' },
  // CAMPAÑA: si hay fotos acá, la portada usa una foto grande de campaña
  // (una ancha para PC y una vertical para celu) en vez del mosaico de "fotos".
  // Para volver al mosaico, dejá "pc" y "celu" vacíos.
  campana: {
    pc: '/img/portada/campana-pc-1672.webp',      // horizontal, con lugar libre a la izquierda para el texto
    pcChica: '/img/portada/campana-pc-1280.webp',
    celu: '/img/portada/campana-celu-1122.webp',  // vertical 4:5
    celuChica: '/img/portada/campana-celu-750.webp',
    respaldo: '/img/portada/campana-celu.jpg',    // para navegadores viejos
    alt: 'Modelo con buzo negro oversize, jean negro holgado y zapatillas blancas y negras, en una plaza de hormigón',
    link: '/tienda/hombres',
    etiqueta: 'Ver el look',
  },
  fotos: [
    { categoria: 'mujer', imagen: '', alt: '', producto: 'crop-top-technical' },
    { categoria: 'hombres', imagen: '', alt: '', producto: 'cyber-puffer-jacket' },
    { categoria: 'accesorios', imagen: '', alt: '', producto: 'bucket-hat-nylon' },
    { categoria: 'ninos', imagen: '', alt: '', producto: 'kids-jogger-fleece' },
  ],
};
