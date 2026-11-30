// Registra momentos clave de la compra en Google Analytics y el Pixel de Meta.
// Si no están activados (códigos vacíos en tienda.js), no hace nada.
const EVENTOS = {
  agregar: { ga: 'add_to_cart', meta: 'AddToCart' },
  revisar: { ga: 'begin_checkout', meta: 'InitiateCheckout' },
  pedido: { ga: 'generate_lead', meta: 'Lead' },          // pedido enviado por WhatsApp
};

// items: [{ id, nombre, precio, cantidad, talle?, color? }]
export function medir(evento, { items = [], valor = 0 } = {}) {
  if (typeof window === 'undefined') return;
  const e = EVENTOS[evento];
  if (!e) return;
  try {
    window.gtag?.('event', e.ga, {
      currency: 'ARS',
      value: valor,
      items: items.map((i) => ({
        item_id: String(i.id), item_name: i.nombre, price: i.precio, quantity: i.cantidad,
        item_variant: [i.talle, i.color].filter(Boolean).join(' / ') || undefined,
      })),
    });
    window.fbq?.('track', e.meta, { currency: 'ARS', value: valor, content_ids: items.map((i) => String(i.id)), content_type: 'product' });
  } catch { /* la medición nunca debe romper la compra */ }
}
