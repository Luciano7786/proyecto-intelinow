import { usarCompras } from '../context/ContextoCompras';

export default function ResumenCompra({ alCerrar }) {
  const { carrito, totalGasto, cerrarCompra, presupuesto } = usarCompras();

  const confirmar = async () => {
    const resultado = await cerrarCompra();
    if (resultado) {
      alCerrar();
      alert("¡Compra guardada en el historial! 🎉");
    }
  };

  const ahorro = presupuesto > 0 ? presupuesto - totalGasto : 0;

  return (
    <div className="modal-overlay animate-fade-in">
      <div className="modal-content">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <span style={{ fontSize: '3rem' }}>🧾</span>
          <h3>Resumen de Compra</h3>
          <p style={{ color: 'var(--text-muted)' }}>{new Date().toLocaleDateString()}</p>
        </div>

        <div className="card" style={{ textAlign: 'center', backgroundColor: 'var(--bg-body)', border: 'none' }}>
           <p className="label">Total Final</p>
           <h2 style={{ fontSize: '2.5rem', color: 'var(--primary)', margin: '0.5rem 0' }}>
             ${totalGasto.toFixed(2)}
           </h2>
           <p style={{ fontSize: '0.9rem' }}>{carrito.length} productos</p>
        </div>

        {presupuesto > 0 && (
          <div style={{ 
            display: 'flex', justifyContent: 'space-between', padding: '1rem', 
            backgroundColor: ahorro >= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            borderRadius: 'var(--radius-md)', marginBottom: '1.5rem',
            color: ahorro >= 0 ? 'var(--secondary)' : 'var(--danger)'
          }}>
            <span>Resultados vs Presupuesto:</span>
            <strong>
              {ahorro >= 0 ? `Ahorraste $${ahorro.toFixed(2)}` : `Te pasaste por $${Math.abs(ahorro).toFixed(2)}`}
            </strong>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <button onClick={alCerrar} className="btn btn-secondary">
            Seguir Comprando
          </button>
          <button onClick={confirmar} className="btn btn-primary">
            ✅ Finalizar y Guardar
          </button>
        </div>
      </div>
    </div>
  );
}
