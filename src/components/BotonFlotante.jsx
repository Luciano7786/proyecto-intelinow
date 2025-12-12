import PropTypes from 'prop-types';

export default function BotonFlotante({ onClick, icono = "+", label = "Agregar" }) {
  return (
    <button 
      onClick={onClick}
      style={{
        position: 'fixed',
        bottom: '90px', // Encima del nav
        right: '1.5rem',
        backgroundColor: 'var(--accent)',
        color: 'white',
        width: '3.5rem',
        height: '3.5rem',
        borderRadius: '50%',
        border: 'none',
        boxShadow: 'var(--shadow-lg)',
        fontSize: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        zIndex: 15
      }}
      aria-label={label}
    >
      {icono}
    </button>
  );
}

BotonFlotante.propTypes = {
  onClick: PropTypes.func.isRequired,
  icono: PropTypes.node,
  label: PropTypes.string,
};
