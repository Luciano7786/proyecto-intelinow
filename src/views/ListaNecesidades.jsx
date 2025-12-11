import { useState } from 'react';
import { usarCompras } from '../context/ContextoCompras';

export default function ListaNecesidades({ cambiarVista }) {
  // Estado para el Modal de Stock
  const [itemEditando, setItemEditando] = useState(null);
  const [stockEditando, setStockEditando] = useState(0);

  // Restauramos variables que se perdieron
  const { listaNecesidades, agregarNecesidad, eliminarNecesidad, actualizarNecesidad } = usarCompras();
  const [nuevoElemento, setNuevoElemento] = useState('');

  const manejarEnvio = (e) => {
    e.preventDefault();
    if (!nuevoElemento.trim()) return;
    agregarNecesidad(nuevoElemento);
    setNuevoElemento('');
  };



  const abrirModalStock = (item) => {
      console.log("Abriendo Edit:", item);
      setItemEditando(item);
      setStockEditando(item.cantidad || 1);
  };

  const guardarStock = async () => {
      if (!itemEditando) return;
      
      console.log("Guardando cantidad:", stockEditando);
      await actualizarNecesidad(itemEditando.id, parseFloat(stockEditando));
      
      setItemEditando(null);
  };

  return (
    <div className="animate-fade-in" style={{ position: 'relative' }}>
      
      {/* MODAL DE STOCK */}
      {itemEditando && (
          <div style={{
              position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 100,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
              <div className="card" style={{ width: '90%', maxWidth: '300px', padding: '1.5rem' }}>
                  <h3 style={{ marginTop: 0 }}>🔢 Cantidad</h3>
                  <p>{itemEditando.texto}</p>
                  
                  <div style={{ margin: '1rem 0' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>¿Cuánto necesitas?</label>
                      <input 
                          type="number" 
                          autoFocus
                          value={stockEditando}
                          onChange={(e) => setStockEditando(e.target.value)}
                          className="input"
                          style={{ width: '100%', fontSize: '1.2rem', textAlign: 'center' }}
                          step="0.001"
                          min="0"
                      />
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => setItemEditando(null)} className="btn btn-secondary" style={{ flex: 1 }}>Cancelar</button>
                      <button onClick={guardarStock} className="btn btn-primary" style={{ flex: 1 }}>Guardar</button>
                  </div>
              </div>
          </div>
      )}

      <div className="card">
        <h2>📝 Lista de Compras</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Lo que necesitas comprar.
        </p>

        <form onSubmit={manejarEnvio} className="input-group" style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            className="input"
            value={nuevoElemento}
            onChange={(e) => setNuevoElemento(e.target.value)}
            placeholder="Ej: Leche, Huevos..."
            autoFocus
          />
          <button type="submit" className="btn btn-primary">
            +
          </button>
        </form>
      </div>

      <div className="grid-responsive">
        {listaNecesidades.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', gridColumn: '1/-1', border: '2px dashed var(--border-color)', borderRadius: 'var(--radius-lg)' }}>
            <p>Tu lista está vacía.</p>
            <p style={{ fontSize: '0.9rem' }}>¡Agrega lo que te falta en casa!</p>
          </div>
        ) : (
          listaNecesidades.map((item) => {
            return (
            <div key={item.id} className="card" style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: 0
            }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: 500 }}>{item.texto}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                       Necesidad: <strong>{item.cantidad || 1}</strong>
                  </span>
              </div>
              
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        console.log("Click en boton cantidad", item);
                        abrirModalStock(item);
                    }}
                    className="btn"
                    style={{ 
                        background: 'var(--bg-body)', 
                        padding: '0.5rem 0.8rem', /* Más grande */
                        border: '1px solid var(--border-color)',
                        cursor: 'pointer',
                        zIndex: 10,
                        position: 'relative'
                    }}
                    title="Editar Cantidad"
                  >
                    🔢
                  </button>
                  <button 
                    onClick={() => eliminarNecesidad(item.id)}
                    className="btn"
                    style={{ color: '#EF4444', padding: '0.25rem 0.5rem' }}
                    aria-label="Eliminar"
                  >
                    🗑️
                  </button>
              </div>
            </div>
            );
          })
        )}
      </div>

      {listaNecesidades.length > 0 && (
        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <button 
            className="btn btn-primary btn-full"
            onClick={cambiarVista}
          >
            Ir a Comprar 🛒
          </button>
        </div>
      )}
    </div>
  );
}
