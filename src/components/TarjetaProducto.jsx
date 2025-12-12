import { formatearMoneda } from '../utils/formateadores';

import PropTypes from 'prop-types';

export default function TarjetaProducto({ item, onEliminar, onEditar }) {
  const precioFinal = parseFloat(item.precio) * parseFloat(item.cantidad);

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', padding: '1rem', marginBottom: 0 }}>
      {/* Header Producto */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
        <div>
          <h4 style={{ margin: 0 }}>{item.descripcion}</h4>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', background: '#F3F4F6', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>
            {item.marca}
          </span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--primary)' }}>
            {formatearMoneda(precioFinal)}
          </span>
        </div>
      </div>
      
      {/* Footer Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
        <span>{item.cantidad} {item.unidad} x ${item.precio}</span>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
           <button 
            onClick={() => onEditar(item)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}
            aria-label="Editar producto"
          >
            ✏️
          </button>
          <button 
            onClick={() => onEliminar(item.id)}
            style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '0.25rem' }}
            aria-label="Eliminar producto"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}

TarjetaProducto.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    descripcion: PropTypes.string.isRequired,
    marca: PropTypes.string,
    cantidad: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    unidad: PropTypes.string,
    precio: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  }).isRequired,
  onEliminar: PropTypes.func.isRequired,
  onEditar: PropTypes.func.isRequired,
};
