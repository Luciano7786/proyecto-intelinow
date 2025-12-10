

export default function DetalleTicket({ compra, alCerrar }) {
  const formatoMoneda = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0
  });

  const fecha = new Date(compra.fecha).toLocaleDateString('es-AR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 100,
      padding: '1rem'
    }} onClick={alCerrar}>
      <div 
        className="card animate-scale-in"
        style={{
          width: '100%',
          maxWidth: '400px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#fff',
          color: '#333', // Ticket siempre claro para legibilidad o estilo recibo
          position: 'relative',
          padding: '0', 
          borderRadius: '0', // Estilo ticket dentado si fuera posible, por ahora cuadrado simple
          clipPath: 'polygon(0 0, 100% 0, 100% 100%, 95% 98%, 90% 100%, 85% 98%, 80% 100%, 75% 98%, 70% 100%, 65% 98%, 60% 100%, 55% 98%, 50% 100%, 45% 98%, 40% 100%, 35% 98%, 30% 100%, 25% 98%, 20% 100%, 15% 98%, 10% 100%, 5% 98%, 0 100%)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ padding: '2rem', textAlign: 'center', borderBottom: '1px dashed #ccc' }}>
          <h2 style={{ margin: 0, fontSize: '1.5rem', textTransform: 'uppercase' }}>InteliNow</h2>
          <p style={{ margin: '0.5rem 0 0', fontSize: '0.8rem', color: '#666' }}>Comprobante de Compra</p>
          <p style={{ margin: '0.5rem 0 0', fontSize: '0.8rem', color: '#666' }}>{fecha}</p>
        </div>

        <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {compra.productos.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ flex: 1 }}>{item.cantidad} x {item.descripcion}</span>
              <span style={{ fontWeight: 600 }}>
                {formatoMoneda.format(parseFloat(item.precio) * parseFloat(item.cantidad))}
              </span>
            </div>
          ))}
        </div>

        <div style={{ padding: '2rem', borderTop: '1px dashed #ccc', marginTop: 'auto' }}>
           <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 700 }}>
             <span>TOTAL</span>
             <span>{formatoMoneda.format(compra.total)}</span>
           </div>
           <div style={{ textAlign: 'center', marginTop: '2rem' }}>
             <p style={{ fontSize: '0.8rem', color: '#666', fontStyle: 'italic' }}>¡Gracias por usar InteliNow!</p>
             <button 
               onClick={alCerrar}
               style={{
                 background: '#333',
                 color: 'white',
                 border: 'none',
                 padding: '0.5rem 2rem',
                 marginTop: '1rem',
                 cursor: 'pointer',
                 borderRadius: '5px'
               }}
             >
               Cerrar
             </button>
           </div>
        </div>
      </div>
    </div>
  );
}
