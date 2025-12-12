import PropTypes from 'prop-types';
import { formatearMoneda, formatearFecha } from '../utils/formateadores';

export default function TarjetaHistorial({ compra, onSeleccionar }) {
  return (
    <div 
      className="card"
      style={{ 
        cursor: 'pointer',
        borderLeft: '4px solid var(--primary)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem'
      }}
      onClick={() => onSeleccionar(compra)}
    >
       <div>
         <h4 style={{ margin: 0 }}>Compra {formatearFecha(compra.fecha)}</h4>
         <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
           {compra.productos.length} productos
         </span>
       </div>
       <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>
         {formatearMoneda(compra.total)}
         <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 400, color: 'var(--primary)', textAlign: 'right' }}>
           VER TICKET &gt;
         </span>
       </div>
    </div>
  );
}

TarjetaHistorial.propTypes = {
  compra: PropTypes.shape({
    id: PropTypes.string,
    fecha: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    productos: PropTypes.array.isRequired,
    total: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  }).isRequired,
  onSeleccionar: PropTypes.func.isRequired,
};
