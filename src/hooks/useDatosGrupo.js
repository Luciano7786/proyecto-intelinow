import { useState, useEffect } from 'react';
import { ServicioCompras } from '../services/servicio.compras';
import { ServicioGrupos } from '../services/servicio.grupos';
import { ServicioStock } from '../services/servicio.stock';
import { ServicioCarrito } from '../services/servicio.carrito';
import { STORAGE_KEYS } from '../utils/constantes';

/**
 * Hook personalizado para manejar la lógica de grupos y sus datos asociados.
 * Sincroniza necesidades, carrito y stock en tiempo real.
 * 
 * @param {Object} usuario - Objeto usuario de Firebase Auth
 * @param {Object} perfil - Perfil extendido del usuario (nombre, foto, etc)
 * @returns {Object} {
 *   grupoActual: string|null,   // ID del grupo seleccionado
 *   misGrupos: Array,          // Lista de grupos del usuario
 *   infoGrupo: Object|null,     // Metadatos del grupo actual
 *   listaNecesidades: Array,   // Items en "Planificar"
 *   carrito: Array,            // Items en "Carrito"
 *   stock: Array,              // Items en "Stock"
 *   setGrupoActual: Function,
 *   setMisGrupos: Function,
 *   crearNuevoGrupo: Function,
 *   unirseAGrupo: Function,
 *   actualizarNombreLista: Function,
 *   salirDeLista: Function,
 *   refrescarGrupos: Function
 * }
 */
export const useDatosGrupo = (usuario, perfil) => {
    const [grupoActual, setGrupoActual] = useState(null);
    const [infoGrupo, setInfoGrupo] = useState(null);
    const [misGrupos, setMisGrupos] = useState([]);
    const [stock, setStock] = useState([]);
    const [cargandoDatos, setCargandoDatos] = useState(false);
    
    // Listas de Compra
    const [listaNecesidades, setListaNecesidades] = useState(() => {
        const guardado = localStorage.getItem(STORAGE_KEYS.NECESIDADES);
        return guardado ? JSON.parse(guardado) : [];
    });
    
    // Historial
    const [historialCompras, setHistorialCompras] = useState(() => {
        try {
            const guardado = localStorage.getItem(STORAGE_KEYS.HISTORIAL);
            return guardado ? JSON.parse(guardado) : [];
        } catch { return []; }
    });

    // Carrito
    const [carrito, setCarrito] = useState(() => {
         try {
            const guardado = localStorage.getItem(STORAGE_KEYS.CARRITO);
            return guardado ? JSON.parse(guardado) : [];
         } catch { return []; }
    });

    // Persistencia Local
    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.HISTORIAL, JSON.stringify(historialCompras));
    }, [historialCompras]);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEYS.CARRITO, JSON.stringify(carrito));
    }, [carrito]);

    // EFECTO 1: Limpieza al desloguearse
    useEffect(() => {
        if (!usuario) {
            // Defer cleanup to avoid synchronous setState warning during render cycle
            const t = setTimeout(() => {
                setGrupoActual(null);
                setMisGrupos([]);
                setInfoGrupo(null);
                setListaNecesidades([]);
                setCarrito([]);
            }, 0);
            return () => clearTimeout(t);
        }
    }, [usuario]);

    // EFECTO 2: Carga Inicial de Grupos
    useEffect(() => {
        if (!usuario || !perfil) return;

        const cargarGruposIniciales = async () => {
            const grupos = await ServicioGrupos.obtenerMisGrupos(usuario.uid);
            setMisGrupos(grupos);

            const grupoGuardadoValido = grupos.find(g => g.id === perfil.grupoActual);
            let grupoSeleccionado = null;

            if (grupoGuardadoValido) {
                grupoSeleccionado = perfil.grupoActual;
            } else if (grupos.length > 0) {
                grupoSeleccionado = grupos[0].id;
                ServicioGrupos.cambiarGrupoActual(usuario.uid, grupos[0].id).catch(console.error);
            } else {
                // Crear grupo por defecto
                try {
                    const nuevoId = await ServicioGrupos.crearGrupo(usuario.uid, "Mi Lista Personal");
                    grupoSeleccionado = nuevoId;
                    setMisGrupos([{
                        id: nuevoId, 
                        nombre: "Mi Lista Personal", 
                        creador: usuario.uid, 
                        miembros: [usuario.uid]
                    }]);
                } catch (e) {
                    console.error("Error creando grupo default:", e);
                }
            }
            
            if (grupoSeleccionado) setGrupoActual(grupoSeleccionado);
        };
        
        cargarGruposIniciales();
    }, [usuario, perfil]);

    // EFECTO 3: Suscripciones y Carga de Datos del Grupo
    useEffect(() => {
        if (!usuario || !grupoActual) return;

        let cancelado = false;

        const iniciarSuscripcion = async () => {
            setCargandoDatos(true);
            const info = await ServicioGrupos.obtenerInfoGrupo(grupoActual);
            if (!cancelado) setInfoGrupo(info || { nombre: 'Grupo Desconocido' });

            const historial = await ServicioCompras.obtenerHistorial(grupoActual);
            if (!cancelado) setHistorialCompras(historial);
            
            setCargandoDatos(false);
        };

        iniciarSuscripcion();

        const desuscribirNecesidades = ServicioCompras.suscribirseNecesidades(grupoActual, (nuevasNecesidades) => {
            if (!cancelado) {
                setListaNecesidades(nuevasNecesidades);
                localStorage.setItem(STORAGE_KEYS.NECESIDADES, JSON.stringify(nuevasNecesidades));
            }
        });

        const desuscribirStock = ServicioStock.suscribirseStock(grupoActual, (nuevoStock) => {
            if (!cancelado) setStock(nuevoStock);
        });

        const desuscribirCarrito = ServicioCarrito.suscribirseCarrito(grupoActual, (nuevosItems) => {
            if (!cancelado) setCarrito(nuevosItems);
        });

        return () => {
            cancelado = true;
            desuscribirNecesidades();
            desuscribirStock();
            desuscribirCarrito();
        };
    }, [usuario, grupoActual]);

    // -- ACCIONES DE GRUPO --

    const refrescarGrupos = async () => {
        if (!usuario) return;
        const grupos = await ServicioGrupos.obtenerMisGrupos(usuario.uid);
        setMisGrupos(grupos);
    };

    const cambiarDeGrupo = async (idGrupo) => {
        if (!usuario) return;
        setGrupoActual(idGrupo); 
        ServicioGrupos.cambiarGrupoActual(usuario.uid, idGrupo).catch(console.error);
    };
    
    return {
        grupoActual,
        setGrupoActual,
        infoGrupo,
        setInfoGrupo,
        misGrupos,
        setMisGrupos,
        stock,
        cargandoDatos,
        listaNecesidades,
        setListaNecesidades,
        historialCompras,
        setHistorialCompras,
        carrito,
        setCarrito,
        refrescarGrupos,
        cambiarDeGrupo
    };
};
