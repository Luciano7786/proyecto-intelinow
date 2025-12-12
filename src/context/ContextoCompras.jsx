import { createContext, useContext, useState, useEffect } from 'react';
import { ServicioCompras } from '../services/servicio.compras';
import { ServicioGrupos } from '../services/servicio.grupos';
import { ServicioStock } from '../services/servicio.stock';
import { ServicioCarrito } from '../services/servicio.carrito';
import { useTema } from '../hooks/useTema';
import { useConectividad } from '../hooks/useConectividad';
import { useDatosUsuario } from '../hooks/useDatosUsuario';
import { useDatosGrupo } from '../hooks/useDatosGrupo';
import { useLogicaCompra } from '../hooks/useLogicaCompra';
import { STORAGE_KEYS } from '../utils/constantes';

const ContextoCompras = createContext();

// eslint-disable-next-line react-refresh/only-export-components, react-hooks/rules-of-hooks
export const usarCompras = () => useContext(ContextoCompras);

export const ProveedorCompras = ({ children }) => {
  // 1. Hooks de Infraestructura y Estado
  const enLinea = useConectividad();
  const [tema, fijarTema] = useTema();
  
  // 2. Datos de Usuario (Auth y Perfil)
  const { usuario, perfil, actualizarPerfil } = useDatosUsuario();

  // 3. Datos de Grupo (Estado y Suscripciones)
  const { 
    grupoActual, setGrupoActual, 
    infoGrupo, setInfoGrupo,
    misGrupos, setMisGrupos,
    stock, 
    cargandoDatos,
    listaNecesidades, setListaNecesidades,
    historialCompras, setHistorialCompras,
    carrito, setCarrito,
    refrescarGrupos,
    cambiarDeGrupo
  } = useDatosGrupo(usuario, perfil);

  // 4. Presupuesto Personal
  const [presupuesto, setPresupuesto] = useState(() => {
    return parseFloat(localStorage.getItem(STORAGE_KEYS.PRESUPUESTO)) || 0;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRESUPUESTO, presupuesto);
  }, [presupuesto]);
  
  // Cálculo derivado
  const totalGasto = carrito.reduce(
    (acc, item) =>
      acc + parseFloat(item.precio) * parseFloat(item.cantidad || 1),
    0
  );

  // Alerta de Gasto
  useEffect(() => {
      if (perfil?.preferencias?.alertaGasto && perfil?.preferencias?.activarAlerta) {
          const limite = parseFloat(perfil.preferencias.alertaGasto);
          // TODO: Implementar notificación visual si supera el límite
          if (totalGasto > limite) {
              // console.warn("Límite superado");
          }
      }
  }, [totalGasto, perfil]);

  // === ACCIONES DE COMPRA Y NEGOCIO ===

  const agregarNecesidad = async (item) => {
    if (!grupoActual) return;
    const existe = listaNecesidades.some(nec => 
        nec.texto.toLowerCase().trim() === item.toLowerCase().trim()
    );

    if (existe) {
        alert("¡Este producto ya está en tu lista!");
        return; 
    }

    try {
      await ServicioCompras.agregarNecesidad(grupoActual, item, usuario.uid);
    } catch (error) {
        console.error("Error agregando necesidad", error);
    }
  };

  const eliminarNecesidad = async (id) => {
    setListaNecesidades(prev => prev.filter(i => i.id !== id));
    try {
        await ServicioCompras.eliminarNecesidad(id);
    } catch { /* ignore */ }
  };

  const actualizarNecesidad = async (id, cantidad) => {
      setListaNecesidades(prev => prev.map(i => i.id === id ? { ...i, cantidad } : i));
      try {
          await ServicioCompras.actualizarNecesidad(id, { cantidad });
      } catch { /* ignore */ }
  };

  const agregarProductoAlCarrito = (producto) => {
    if (!grupoActual) return;
    
    if (perfil?.preferencias?.activarAlerta) {
        const costoProducto = parseFloat(producto.precio) * (producto.cantidad || 1);
        const nuevoTotal = totalGasto + costoProducto;
        const limite = parseFloat(perfil.preferencias.alertaGasto);
        if (nuevoTotal > limite) {
           // toast o alert
        }
    }

    ServicioCarrito.agregarProducto(grupoActual, {
        ...producto,
        fecha: new Date().toISOString()
    });
  };

  const eliminarDelCarrito = (id) => {
    if (!grupoActual) return;
    ServicioCarrito.eliminarProducto(grupoActual, id);
  };

  const limpiarCarrito = () => {
    if (!grupoActual) return;
    if (window.confirm("¿Estás seguro de vaciar el carrito para TODOS?")) {
      ServicioCarrito.vaciarCarrito(grupoActual);
    }
  };

  // 5. Lógica de Negocio (Extráida)
  const { cerrarCompra } = useLogicaCompra(
      usuario, 
      grupoActual, 
      carrito, 
      totalGasto, 
      setHistorialCompras, 
      setCarrito, 
      setListaNecesidades, 
      setGrupoActual, 
      refrescarGrupos
  );

  // Acciones de Grupo Extra
  const unirseAGrupo = async (codigoGrupo) => {
      if (!usuario) return false;
      try {
          await ServicioGrupos.unirseAGrupo(usuario.uid, codigoGrupo);
          setGrupoActual(codigoGrupo);
          refrescarGrupos();
          return true;
      } catch (e) {
          alert(e.message);
          return false;
      }
  };

  const crearNuevoGrupo = async (nombre) => {
      if (!usuario) return;
      try {
          const idNuevoGrupo = await ServicioGrupos.crearGrupo(usuario.uid, nombre);
          setGrupoActual(idNuevoGrupo);
          refrescarGrupos();
          return idNuevoGrupo;
      } catch {
          alert("Error creando grupo");
      }
  };
  
  const actualizarNombreLista = async (idGrupo, nuevoNombre) => {
      try {
          await ServicioGrupos.actualizarNombreGrupo(idGrupo, nuevoNombre);
          refrescarGrupos();
          if (grupoActual === idGrupo && infoGrupo) {
              setInfoGrupo({ ...infoGrupo, nombre: nuevoNombre });
          }
          return true;
      } catch { return false; }
  };

  const salirDeLista = async (idGrupo) => {
      if (!usuario) return;
      if (window.confirm("¿Seguro que quieres borrar/salir de esta lista?")) { 
          try {
              await ServicioGrupos.salirDelGrupo(usuario.uid, idGrupo);
              
              // Refrescamos y tratamos de movernos al siguiente grupo
              const grupos = await ServicioGrupos.obtenerMisGrupos(usuario.uid);
              setMisGrupos(grupos);

              if (grupoActual === idGrupo) {
                  const siguiente = grupos.length > 0 ? grupos[0].id : null;
                  setGrupoActual(siguiente);
                  if (siguiente) ServicioGrupos.cambiarGrupoActual(usuario.uid, siguiente);
              }
              return true;
          } catch {
              alert("Error al salir del grupo");
              return false;
          }
      }
  };

  const actualizarStock = async (producto, cantidad, unidad) => {
      if (!grupoActual) return;
      try {
          await ServicioStock.actualizarStock(grupoActual, producto, cantidad, unidad);
      } catch { /* ignore */ }
  };

  const obtenerProductosPrevios = () => {
    const nombres = new Set();
    historialCompras.forEach(compra => {
        compra.productos.forEach(p => nombres.add(p.descripcion));
    });
    listaNecesidades.forEach(n => nombres.add(n.texto)); 
    return Array.from(nombres);
  };

  return (
    <ContextoCompras.Provider value={{
      // Usuario & Infra
      usuario, 
      perfil,
      enLinea,
      tema,
      fijarTema,
      actualizarPerfil,
      
      // Grupo & Datos
      grupoActual, 
      infoGrupo,
      misGrupos, 
      stock, 
      cargandoDatos,
      listaNecesidades,
      carrito,
      historialCompras,
      
      // Acciones
      agregarNecesidad,
      eliminarNecesidad,
      actualizarNecesidad,
      agregarProducto: agregarProductoAlCarrito,
      eliminarProducto: eliminarDelCarrito,
      limpiarCarrito,
      cerrarCompra,
      obtenerProductosPrevios,
      
      // Presupuesto
      totalGasto,
      presupuesto,
      setPresupuesto,
      
      // Gestión de Grupos
      actualizarStock,
      unirseAGrupo,
      crearNuevoGrupo, 
      cambiarDeGrupo,
      actualizarNombreLista,
      salirDeLista,
      refrescarGrupos 
    }}>
      {children}
    </ContextoCompras.Provider>
  );
};
