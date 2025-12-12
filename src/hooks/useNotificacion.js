import { useContext } from 'react';
import { ContextoNotificaciones } from '../context/ContextoNotificaciones';

export const useNotificacion = () => {
    const context = useContext(ContextoNotificaciones);
    if (!context) {
        throw new Error('useNotificacion debe ser usado dentro de un ProveedorNotificaciones');
    }
    return context;
};
