import { useState } from 'react';
import { usarCompras } from '../context/ContextoCompras';

export default function ListaNecesidades({ cambiarVista }) {
  const { listaNecesidades, agregarNecesidad, eliminarNecesidad } = usarCompras();
  const [nuevoElemento, setNuevoElemento] = useState('');

  const manejarEnvio = (e) => {
    e.preventDefault();
    if (!nuevoElemento.trim()) return;
    agregarNecesidad(nuevoElemento);
    setNuevoElemento('');
  };

  return (
    <div className="animate-fade-in">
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
          listaNecesidades.map((item) => (
            <div key={item.id} className="card" style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: 0
            }}>
              <span style={{ fontWeight: 500 }}>{item.texto}</span>
              <button 
                onClick={() => eliminarNecesidad(item.id)}
                className="btn"
                style={{ color: '#EF4444', padding: '0.25rem 0.5rem' }}
                aria-label="Eliminar"
              >
                🗑️
              </button>
            </div>
          ))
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
