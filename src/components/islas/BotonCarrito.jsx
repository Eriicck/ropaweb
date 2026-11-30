import Icono from '../Icono.jsx';
import { useCarrito } from '../../lib/carrito.js';

export default function BotonCarrito() {
  const { unidades } = useCarrito();
  return (
    <a
      href="/carrito"
      className="boton-icono"
      style={{ position: 'relative' }}
      aria-label={unidades ? `Carrito: ${unidades} ${unidades === 1 ? 'prenda' : 'prendas'}` : 'Carrito vacío'}
    >
      <Icono nombre="bolsa" />
      {unidades > 0 && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute', top: '0.25rem', right: '0.125rem',
            minWidth: '1.25rem', height: '1.25rem', padding: '0 0.25rem',
            borderRadius: '999px', background: 'var(--texto)', color: 'var(--fondo)',
            fontSize: '0.75rem', fontWeight: 800, lineHeight: '1.25rem', textAlign: 'center',
          }}
        >
          {unidades}
        </span>
      )}
    </a>
  );
}
