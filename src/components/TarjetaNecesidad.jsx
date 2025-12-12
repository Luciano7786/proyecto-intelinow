import PropTypes from 'prop-types';

export default function TarjetaNecesidad({ item, onEditarCantidad, onEliminar }) {
  return (
    <div className="card" style={{ 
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
                onEditarCantidad(item);
            }}
            className="btn"
            style={{ 
                background: 'var(--bg-body)', 
                padding: '0.5rem 0.8rem',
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
            onClick={() => onEliminar(item.id)}
            className="btn"
            style={{ color: '#EF4444', padding: '0.25rem 0.5rem' }}
            aria-label="Eliminar"
          >
            🗑️
          </button>
      </div>
    </div>
  );
}

TarjetaNecesidad.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    texto: PropTypes.string.isRequired,
    cantidad: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
  onEditarCantidad: PropTypes.func.isRequired,
  onEliminar: PropTypes.func.isRequired,
};
