import { useState } from 'react';
import { usarCompras } from '../context/ContextoCompras';
import DetalleTicket from '../components/DetalleTicket';
import ComparativaMensual from '../components/ComparativaMensual'; // Nuevo

export default function HistorialCompras() {
  const { historialCompras } = usarCompras();
  const [ticketSeleccionado, setTicketSeleccionado] = useState(null);

  const formatoMoneda = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0
  });

  const formatearFecha = (cadenaIso) => {
    return new Date(cadenaIso).toLocaleDateString('es-AR', {
       day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="animate-fade-in">
      <h2 style={{ marginBottom: '1rem', textAlign: 'center' }}>🧾 Tus Tickets</h2>

      {/* Gamificación: Gráfico Comparativo */}
      <ComparativaMensual />

      {historialCompras.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
          <p>Aún no has cerrado ninguna compra.</p>
          <p>¡Ve al súper y estrena la app! 🛒</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[...historialCompras].reverse().map((compra, indice) => (
            <div 
              key={compra.id || indice} 
              className="card"
              style={{ 
                cursor: 'pointer',
                borderLeft: '4px solid var(--primary)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem'
              }}
              onClick={() => setTicketSeleccionado(compra)}
            >
               <div>
                 <h4 style={{ margin: 0 }}>Compra {formatearFecha(compra.fecha)}</h4>
                 <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                   {compra.productos.length} productos
                 </span>
               </div>
               <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>
                 {formatoMoneda.format(compra.total)}
                 <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 400, color: 'var(--primary)', textAlign: 'right' }}>
                   VER TICKET &gt;
                 </span>
               </div>
            </div>
          ))}
        </div>
      )}

      {ticketSeleccionado && (
        <DetalleTicket 
          compra={ticketSeleccionado} 
          alCerrar={() => setTicketSeleccionado(null)} 
        />
      )}
    </div>
  );
}
