// Pedidos que llegaron desde el checkout (se guardan al tocar "Enviar por WhatsApp")
import { useEffect, useMemo, useState } from 'react';
import Icono from '../Icono.jsx';
import { precio } from '../../lib/formato.js';
import { Aviso, fechaCorta, useToast } from './ui.jsx';

const ESTADOS = [
  { id: 'nuevo', nombre: 'Nuevo' },
  { id: 'confirmado', nombre: 'Confirmado' },
  { id: 'enviado', nombre: 'Enviado' },
  { id: 'entregado', nombre: 'Entregado' },
  { id: 'cancelado', nombre: 'Cancelado' },
];
const nombreEstado = (id) => ESTADOS.find((e) => e.id === id)?.nombre ?? id;

// Teléfono argentino a formato wa.me (54 + 9 + número sin 0 ni 15)
function linkWhatsapp(telefono, codigo) {
  let n = String(telefono).replace(/\D/g, '');
  if (n.startsWith('54')) n = n.slice(2);
  if (n.startsWith('0')) n = n.slice(1);
  if (n.length === 10 && !n.startsWith('9')) n = '9' + n;
  return `https://wa.me/54${n}?text=${encodeURIComponent(`¡Hola! Te escribimos de Street Cult por tu pedido ${codigo}.`)}`;
}

export default function Pedidos({ api, alContarNuevos }) {
  const [pedidos, setPedidos] = useState(null);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState('activos');
  const [toast, elementoToast] = useToast();

  const cargar = async () => {
    setError('');
    try {
      const lista = await api.leerPedidos();
      setPedidos(lista);
      alContarNuevos(lista.filter((p) => p.estado === 'nuevo').length);
    } catch (e) { setError(api.explicarError(e)); }
  };
  useEffect(() => { cargar(); }, []);

  const lista = useMemo(() => (pedidos ?? []).filter((p) => (
    filtro === 'todos' ? true
      : filtro === 'activos' ? !['entregado', 'cancelado'].includes(p.estado)
        : p.estado === filtro
  )), [pedidos, filtro]);

  const cambiarEstado = async (p, estado) => {
    try {
      const { stockDescontado, movimiento, avisos } = await api.cambiarEstadoPedido(p, estado);
      const nueva = pedidos.map((x) => (x.id === p.id ? { ...x, estado, stockDescontado } : x));
      setPedidos(nueva);
      alContarNuevos(nueva.filter((x) => x.estado === 'nuevo').length);
      const stock = movimiento < 0 ? ' · stock descontado' : movimiento > 0 ? ' · stock devuelto' : '';
      const extra = avisos.length ? ` · Ojo: ${avisos.join('; ')}` : '';
      toast(`Pedido ${p.codigo}: ${nombreEstado(estado)}${stock}${extra}${movimiento ? '. Tocá "Publicar cambios" para actualizar la tienda.' : ''}`, avisos.length > 0);
    } catch (e) { toast(api.explicarError(e), true); }
  };

  const borrar = async (p) => {
    if (!confirm(`¿Borrar el pedido ${p.codigo}? No se puede deshacer.`)) return;
    try {
      await api.borrarPedido(p.id);
      const nueva = pedidos.filter((x) => x.id !== p.id);
      setPedidos(nueva);
      alContarNuevos(nueva.filter((x) => x.estado === 'nuevo').length);
      toast('Pedido borrado');
    } catch (e) { toast(api.explicarError(e), true); }
  };

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!pedidos) return <div className="adm-cargando">Cargando pedidos…</div>;

  return (
    <>
      <div className="adm-titulo">
        <h1>Pedidos</h1>
        <button type="button" className="boton boton-secundario" onClick={cargar}><Icono nombre="refrescar" /> Actualizar</button>
        <p>Cada pedido llega acá cuando el cliente toca "Enviar por WhatsApp". El código (SC-…) aparece también en el mensaje que te llega. El stock se maneja solo: al pasar un pedido a <strong>Confirmado</strong> se descuenta, y si lo <strong>cancelás</strong> vuelve. Después tocá <strong>Publicar cambios</strong> en Inicio para que la tienda lo muestre.</p>
      </div>

      <div className="adm-herramientas">
        <label className="solo-lectores" htmlFor="filtro-pedidos">Mostrar</label>
        <select id="filtro-pedidos" className="input" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="activos">Pendientes (sin entregar ni cancelar)</option>
          <option value="todos">Todos</option>
          {ESTADOS.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
        </select>
      </div>

      {lista.length === 0 ? (
        <p className="adm-vacio">{pedidos.length ? 'No hay pedidos con ese filtro.' : 'Todavía no llegó ningún pedido.'}</p>
      ) : (
        <ul className="adm-lista">
          {lista.map((p) => {
            const unidades = (p.items ?? []).reduce((a, i) => a + Number(i.cantidad || 0), 0);
            return (
              <li key={p.id}>
                <details className="adm-pedido">
                  <summary>
                    <strong>{p.codigo} · {p.cliente?.nombre}</strong>
                    <span className={`adm-estado adm-estado-${p.estado}`}>{nombreEstado(p.estado)}</span>
                    <span>{fechaCorta(p.creado)} · {unidades} {unidades === 1 ? 'prenda' : 'prendas'} · {p.entrega === 'envio' ? 'Envío' : 'Retiro'}</span>
                    <strong>{precio(p.total)}</strong>
                  </summary>
                  <div className="adm-pedido-cuerpo">
                    <ul className="adm-pedido-items">
                      {(p.items ?? []).map((i, n) => (
                        <li key={n}>
                          {i.foto ? <img src={i.foto} alt="" width="40" height="40" loading="lazy" /> : <span />}
                          <span>{i.cantidad} × {i.nombre} — Talle {i.talle} · {i.color}</span>
                          <span className="precio">{precio(i.precio * i.cantidad)}</span>
                        </li>
                      ))}
                    </ul>
                    <p><strong>Teléfono:</strong> {p.cliente?.telefono}</p>
                    {p.direccion && <p><strong>Dirección:</strong> {p.direccion}</p>}
                    {p.notas && <p><strong>Aclaraciones:</strong> {p.notas}</p>}
                    <p className="texto-suave">
                      <Icono nombre={p.stockDescontado ? 'check' : 'info'} tamano={14} />{' '}
                      {p.stockDescontado ? 'Stock descontado de este pedido.' : 'El stock todavía no se descontó (se descuenta al confirmar).'}
                    </p>
                    <div className="adm-herramientas" style={{ marginBottom: 0 }}>
                      <label className="solo-lectores" htmlFor={`estado-${p.id}`}>Estado del pedido {p.codigo}</label>
                      <select id={`estado-${p.id}`} className="input" value={p.estado} onChange={(e) => cambiarEstado(p, e.target.value)}>
                        {ESTADOS.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
                      </select>
                      <a className="boton boton-whatsapp" href={linkWhatsapp(p.cliente?.telefono ?? '', p.codigo)} target="_blank" rel="noopener">
                        <Icono nombre="whatsapp" /> Escribirle
                      </a>
                      <button type="button" className="boton-icono" onClick={() => borrar(p)} aria-label={`Borrar pedido ${p.codigo}`} title="Borrar"><Icono nombre="tacho" /></button>
                    </div>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
      {elementoToast}
    </>
  );
}
