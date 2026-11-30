// Datos generales de la tienda. Si cambia el WhatsApp o el texto de la cinta, se cambia acá.
export const TIENDA = {
  nombre: 'Street Cult',
  descripcion: 'Ropa urbana técnica para el día a día. Envíos a todo el país y retiro en Palermo.',
  whatsapp: '5491124952866',
  envioGratisDesde: 100000,
  retiro: 'Local en Palermo, CABA',
  instagram: 'https://www.instagram.com/',
};

// "slug" = cómo aparece la categoría en el link (sin tildes ni eñes)
export const CATEGORIAS = [
  { nombre: 'Hombres', slug: 'hombres' },
  { nombre: 'Mujer', slug: 'mujer' },
  { nombre: 'Niños', slug: 'ninos' },
  { nombre: 'Accesorios', slug: 'accesorios' },
];

export const PRODUCTOS_POR_PAGINA = 8;

// Franja de arriba de todo. En el celu se ve solo el primer mensaje. Lista vacía [] = sin franja.
export const PROMO = ['Envío gratis desde $100.000', '3 cuotas sin interés', 'Cambios sin cargo'];

// Portada de la página de inicio.
// - Sin "imagen": se arma sola con fotos de productos alrededor del texto (lista "collage").
// - Con "imagen" (ej. '/img/portada-ancha.jpg'): usa esa foto ancha de fondo.
//   Tiene que tener el centro despejado, porque ahí va el texto.
export const PORTADA = {
  antetitulo: 'Nueva colección',
  titulo: 'Urban Evolution',
  bajada: 'Ropa técnica para el caos urbano. Elegís, nos mandás el pedido por WhatsApp y te lo llevamos.',
  boton: { texto: 'Comprar ahora', link: '/tienda/todos' },
  imagen: null,
  imagenAlt: '',
  collage: ['oversized-heavy-hoodie', 'tactical-sneakers', 'graphic-tee-chaos', 'cargo-tech-pant'],
};
