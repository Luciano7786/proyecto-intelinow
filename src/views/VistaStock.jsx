import { useState } from 'react';
import { usarCompras } from '../context/ContextoCompras';

export default function VistaStock() {
  const { stock, actualizarStock, misGrupos, grupoActual, cambiarDeGrupo, agregarNecesidad } = usarCompras();
  const [busqueda, setBusqueda] = useState('');

  const itemsFiltrados = stock
    .filter(item => item.nombre.toLowerCase().includes(busqueda.toLowerCase()))
    .sort((a, b) => a.nombre.localeCompare(b.nombre));

  const modificarCantidad = async (item, delta) => {
      const nuevaCantidad = Math.max(0, (item.cantidad || 0) + delta);
      // Usamos 'nombre' como identificador/base, el servicio se encarga de lo demas
      // Pasamos el objeto completo para que mantenga ID si lo tiene
      await actualizarStock(item, nuevaCantidad, item.unidad || 'unidad');
  };

  return (
    <div className="animate-fade-in">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h2 style={{ margin: 0 }}>📦 Stock</h2>
            <select 
                value={grupoActual || ''} 
                onChange={(e) => cambiarDeGrupo(e.target.value)}
                className="select"
                style={{ width: 'auto', minWidth: '150px', padding: '0.4rem', fontSize: '0.9rem' }}
            >
                {misGrupos.map(g => (
                    <option key={g.id} value={g.id}>
                        {g.nombre}
                    </option>
                ))}
            </select>
        </div>
        
        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>
          Gestiona el inventario de <strong>{misGrupos.find(g => g.id === grupoActual)?.nombre || 'esta lista'}</strong>.
        </p>

        <input 
            type="text" 
            placeholder="Buscar producto..." 
            className="input"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{ width: '100%' }}
        />
      </div>

      <div className="grid-responsive">
          {itemsFiltrados.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', gridColumn: '1/-1' }}>
                  {busqueda ? 'No se encontraron productos.' : 'No tienes stock registrado aún.'}
              </div>
          ) : (
              itemsFiltrados.map(item => (
                  <div key={item.id || item.nombre} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 0 }}>
                      <div>
                          <h4 style={{ margin: 0 }}>{item.nombre}</h4>
                          <small style={{ color: 'var(--text-muted)' }}>{item.unidad}</small>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'var(--bg-body)', padding: '0.25rem', borderRadius: 'var(--radius-md)' }}>
                          <button 
                             onClick={() => agregarNecesidad(item.nombre)}
                             className="btn"
                             style={{ background: 'none', border: 'none', fontSize: '1.2rem', padding: '0 0.5rem', cursor: 'pointer' }}
                             title="Agregar a Lista de Compras"
                          >
                             📝+
                          </button>
                          <div style={{ width: '1px', height: '1.5rem', background: 'var(--border-color)', margin: '0 0.2rem' }}></div>
                          <button 
                            onClick={() => {
                                const step = (item.unidad === 'kg' || item.unidad === 'litro') ? 0.25 : 1;
                                modificarCantidad(item, -step);
                            }}
                            className="btn"
                            style={{ width: '2rem', height: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}
                          >
                              -
                          </button>
                          <input 
                              type="number"
                              value={item.cantidad}
                              onChange={(e) => {
                                  let val = parseFloat(e.target.value);
                                  if (isNaN(val)) val = 0;
                                  actualizarStock(item, val, item.unidad || 'unidad');
                              }}
                              className="input-transparent"
                              style={{ 
                                  minWidth: '3rem', 
                                  textAlign: 'center', 
                                  fontWeight: 'bold',
                                  border: 'none',
                                  background: 'transparent',
                                  padding: 0,
                                  margin: 0,
                                  fontSize: '1rem',
                                  width: '4rem',
                                  appearance: 'textfield' // removes spinners in some browsers for cleaner look
                              }}
                              step="0.001"
                              min="0"
                          />
                          <button 
                            onClick={() => {
                                const step = (item.unidad === 'kg' || item.unidad === 'litro') ? 0.25 : 1;
                                modificarCantidad(item, step);
                            }}
                            className="btn"
                            style={{ width: '2rem', height: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, backgroundColor: 'var(--primary)', color: 'white' }}
                          >
                              +
                          </button>
                      </div>
                  </div>
              ))
          )}
      </div>
    </div>
  );
}
