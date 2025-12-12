import { useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ContextoNotificaciones } from './ContextoNotificaciones';

// Componente visual de la Notificación
const Notificacion = ({ mensaje, tipo, onClose }) => {
  const estilos = {
    fixed: {
      position: 'fixed',
      bottom: '80px',
      left: '50%',
      transform: 'translateX(-50%)',
      backgroundColor: tipo === 'error' ? '#EF4444' : '#10B981',
      color: 'white',
      padding: '0.75rem 1.5rem',
      borderRadius: '50px',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontSize: '0.9rem',
      animation: 'slideUp 0.3s ease-out',
      cursor: 'pointer'
    }
  };

  return createPortal(
    <div style={estilos.fixed} onClick={onClose}>
      <span>{tipo === 'error' ? '❌' : '✅'}</span>
      <span>{mensaje}</span>
    </div>,
    document.body
  );
};

export const ProveedorNotificaciones = ({ children }) => {
  const [notificacion, setNotificacion] = useState(null);

  const mostrarNotificacion = useCallback((mensaje, tipo = 'exito') => {
    setNotificacion({ mensaje, tipo });
    setTimeout(() => {
        setNotificacion(null);
    }, 3000);
  }, []);

  return (
    <ContextoNotificaciones.Provider value={{ mostrarNotificacion }}>
      {children}
      {notificacion && <Notificacion mensaje={notificacion.mensaje} tipo={notificacion.tipo} onClose={() => setNotificacion(null)} />}
    </ContextoNotificaciones.Provider>
  );
};
