import { useState } from 'react';
import { usarCompras } from '../context/ContextoCompras';
import DetalleTicket from '../components/DetalleTicket';
import ComparativaMensual from '../components/ComparativaMensual';
import TarjetaHistorial from '../components/TarjetaHistorial';

export default function HistorialCompras() {
  const { historialCompras } = usarCompras();
  const [ticketSeleccionado, setTicketSeleccionado] = useState(null);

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
            <TarjetaHistorial 
                key={compra.id || indice} 
                compra={compra} 
                onSeleccionar={setTicketSeleccionado} 
            />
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
