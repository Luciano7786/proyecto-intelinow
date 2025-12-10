import { useState } from 'react';
import { usarCompras } from '../context/ContextoCompras';

export default function ControlPresupuesto() {
  const { presupuesto, setPresupuesto, totalGasto } = usarCompras();
  const [editando, setEditando] = useState(false);
  const [valorTemporal, setValorTemporal] = useState(presupuesto);

  const porcentaje = presupuesto > 0 ? (totalGasto / presupuesto) * 100 : 0;
  
  // Color dinámico según uso del presupuesto
  let colorProgreso = 'var(--secondary)'; // Verde
  if (porcentaje > 75) colorProgreso = 'var(--accent)'; // Amarillo
  if (porcentaje > 100) colorProgreso = 'var(--danger)'; // Rojo

  const guardar = () => {
    setPresupuesto(parseFloat(valorTemporal) || 0);
    setEditando(false);
  };

  return (
    <div className="card" style={{ marginBottom: '1rem', borderLeft: `4px solid ${colorProgreso}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h3 style={{ fontSize: '1rem', margin: 0 }}>💰 Control de Presupuesto</h3>
        <button 
          onClick={() => setEditando(!editando)} 
          style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.9rem' }}
        >
          {editando ? 'Cerrar' : 'Editar'}
        </button>
      </div>

      {editando ? (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input 
            type="number" 
            className="input" 
            value={valorTemporal} 
            onChange={(e) => setValorTemporal(e.target.value)}
            placeholder="Define tu límite"
            autoFocus
          />
          <button className="btn btn-primary" onClick={guardar}>OK</button>
        </div>
      ) : (
        <>
          {presupuesto > 0 ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                <span>Gastado: <strong>${totalGasto.toFixed(2)}</strong></span>
                <span>Límite: ${presupuesto}</span>
              </div>
              
              {/* Barra de Progreso */}
              <div style={{ 
                width: '100%', height: '10px', backgroundColor: 'var(--border-color)', 
                borderRadius: '5px', overflow: 'hidden' 
              }}>
                <div style={{ 
                  width: `${Math.min(porcentaje, 100)}%`, 
                  height: '100%', 
                  backgroundColor: colorProgreso,
                  transition: 'width 0.5s ease, background-color 0.5s ease'
                }} />
              </div>
              
              {porcentaje > 100 && (
                <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '0.5rem', fontWeight: 600 }}>
                  ⚠️ ¡Has excedido tu presupuesto!
                </p>
              )}
            </div>
          ) : (
             <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
               No has definido un límite. <span style={{color: 'var(--primary)', cursor: 'pointer'}} onClick={() => setEditando(true)}>Definir ahora.</span>
             </p>
          )}
        </>
      )}
    </div>
  );
}
