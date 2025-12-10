import { createContext, useContext, useState, useEffect } from 'react';
import { ServicioCompras } from '../services/servicio.compras';
import { ServicioGrupos } from '../services/servicio.grupos';
import { auth } from '../services/firebase.config';
import { onAuthStateChanged } from 'firebase/auth';

const ContextoCompras = createContext();

// eslint-disable-next-line react-refresh/only-export-components, react-hooks/rules-of-hooks
export const usarCompras = () => useContext(ContextoCompras);

export const ProveedorCompras = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [perfil, setPerfil] = useState(null); // Datos extendidos: nombre, foto, preferencias
  
  // Estado de Conectividad
  const [enLinea, setEnLinea] = useState(navigator.onLine);
  
  const [cargandoDatos, setCargandoDatos] = useState(false);
  
  // Estado para Grupos
  const [grupoActual, setGrupoActual] = useState(null);
  const [infoGrupo, setInfoGrupo] = useState(null);
  const [misGrupos, setMisGrupos] = useState([]); 

  // Estado para el presupuesto
  const [presupuesto, setPresupuesto] = useState(() => {
    return parseFloat(localStorage.getItem('intelinow_presupuesto')) || 0;
  });

  // Estado para el tema (Oscuro/Claro)
  const [tema, fijarTema] = useState(() => {
    return localStorage.getItem('intelinow_theme') || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', tema);
    localStorage.setItem('intelinow_theme', tema);
  }, [tema]);

  useEffect(() => {
    localStorage.setItem('intelinow_presupuesto', presupuesto);
  }, [presupuesto]);
  
  // Listeners de Red
  useEffect(() => {
    const alEstarOnline = () => setEnLinea(true);
    const alEstarOffline = () => setEnLinea(false);

    window.addEventListener('online', alEstarOnline);
    window.addEventListener('offline', alEstarOffline);

    return () => {
        window.removeEventListener('online', alEstarOnline);
        window.removeEventListener('offline', alEstarOffline);
    };
  }, []);

  const [listaNecesidades, setListaNecesidades] = useState(() => {
    const guardado = localStorage.getItem("intelinow_necesidades");
    return guardado ? JSON.parse(guardado) : [];
  });

  const [carrito, setCarrito] = useState(() => {
    const guardado = localStorage.getItem("intelinow_carrito");
    return guardado ? JSON.parse(guardado) : [];
  });

  const [historialCompras, setHistorialCompras] = useState([]);

  // 1. Detectar usuario y cargar Perfil + Lista de Grupos
  useEffect(() => {
    const desuscribir = onAuthStateChanged(auth, async (usuarioActual) => {
      setUsuario(usuarioActual);
      
      if (usuarioActual) {
          try {
              let perfilDatos = await ServicioGrupos.obtenerPerfil(usuarioActual.uid);
              
              if (!perfilDatos) {
                  await ServicioGrupos.inicializarUsuario(usuarioActual.uid, usuarioActual.email);
                  perfilDatos = await ServicioGrupos.obtenerPerfil(usuarioActual.uid);
              }
              
              if (perfilDatos) {
                  setPerfil(perfilDatos); // Guardar perfil completo
                  const grupos = await ServicioGrupos.obtenerMisGrupos(usuarioActual.uid);
                  setMisGrupos(grupos);

                  if (perfilDatos.grupoActual) {
                      setGrupoActual(perfilDatos.grupoActual);
                      await ServicioCompras.migrarDatosUsuarioAGrupo(usuarioActual.uid, perfilDatos.grupoActual);
                  } else if (grupos.length > 0) {
                      setGrupoActual(grupos[0].id);
                  }
              }
          } catch (e) {
              console.error("Error cargando perfil:", e);
          }
      } else {
          setGrupoActual(null);
          setInfoGrupo(null);
          setMisGrupos([]);
          setListaNecesidades([]);
          setHistorialCompras([]);
          setPerfil(null);
      }
    });
    return () => desuscribir();
  }, []);

  // 2. Cargar datos del Grupo 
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
            localStorage.setItem("intelinow_necesidades", JSON.stringify(nuevasNecesidades));
        }
    });

    return () => {
        cancelado = true;
        desuscribirNecesidades();
    };
  }, [usuario, grupoActual]);

  useEffect(() => {
    localStorage.setItem("intelinow_carrito", JSON.stringify(carrito));
  }, [carrito]); 

  const totalGasto = carrito.reduce(
    (acc, item) =>
      acc + parseFloat(item.precio) * parseFloat(item.cantidad || 1),
    0
  );

  // Alerta de Gasto
  useEffect(() => {
      if (perfil?.preferencias?.alertaGasto && perfil?.preferencias?.activarAlerta) {
          const limite = parseFloat(perfil.preferencias.alertaGasto);
          if (totalGasto > limite) {
              // Podríamos usar un toast, por ahora solo console o alerta en agregar
          }
      }
  }, [totalGasto, perfil]);


  // Acciones Firebase
  const agregarNecesidad = async (item) => {
    if (!grupoActual) return;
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
    } catch (e) { console.error(e); }
  };

  const agregarProductoAlCarrito = (producto) => {
    setCarrito((prev) => {
       const nuevoCarrito = [
        ...prev,
        { ...producto, id: crypto.randomUUID(), fecha: new Date().toISOString() },
       ];
       
       // Verificar Alerta
       if (perfil?.preferencias?.activarAlerta) {
           const nuevoTotal = nuevoCarrito.reduce((acc, item) => acc + (parseFloat(item.precio) * (item.cantidad || 1)), 0);
           const limite = parseFloat(perfil.preferencias.alertaGasto);
           if (nuevoTotal > limite) {
               alert(`⚠️ ALERTA DE GASTO: Has superado tu límite de $${limite}`);
           }
       }
       return nuevoCarrito;
    });
  };

  const eliminarDelCarrito = (id) => {
    setCarrito((prev) => prev.filter((item) => item.id !== id));
  };

  const limpiarCarrito = () => {
    if (confirm("¿Estás seguro de vaciar el carrito actual?")) {
      setCarrito([]);
    }
  };

  const cerrarCompra = async () => {
     if (carrito.length === 0) return;
     if (!grupoActual) {
         alert("Error: No perteneces a un grupo.");
         return;
     }
     
     const nuevaCompra = {
       fecha: new Date().toISOString(),
       productos: [...carrito],
       total: totalGasto
     };

     const compraOptimista = { ...nuevaCompra, id: `temp-${Date.now()}` };
     setHistorialCompras(prev => [compraOptimista, ...prev]);
     setCarrito([]);

     if (usuario) {
        try {
           await ServicioCompras.guardarCompra(grupoActual, nuevaCompra, usuario.uid);
           const historialActualizado = await ServicioCompras.obtenerHistorial(grupoActual);
           setHistorialCompras(historialActualizado);
        } catch (error) {
            console.error("Error guardando compra en Firebase", error);
            // Si es offline, firebase lo encola, asi que no necesariamente fallará si hay persistencia.
            // Pero si falla por otra cosa, alertamos.
        }
     }
     return nuevaCompra;
  };

  // === ACCIONES MULTI-GRUPO & CRUD ===

  const unirseAGrupo = async (codigoGrupo) => {
      if (!usuario) return false;
      try {
          await ServicioGrupos.unirseAGrupo(usuario.uid, codigoGrupo);
          setGrupoActual(codigoGrupo);
          
          const grupos = await ServicioGrupos.obtenerMisGrupos(usuario.uid);
          setMisGrupos(grupos);
          return true;
      } catch (e) {
          console.error(e);
          alert(e.message);
          return false;
      }
  };

  const crearNuevoGrupo = async (nombre) => {
      if (!usuario) return;
      try {
          const idNuevoGrupo = await ServicioGrupos.crearGrupo(usuario.uid, nombre);
          setGrupoActual(idNuevoGrupo);
          
          const grupos = await ServicioGrupos.obtenerMisGrupos(usuario.uid);
          setMisGrupos(grupos);
          return idNuevoGrupo;
      } catch (e) {
          console.error(e);
          alert("Error creando grupo");
      }
  };

  const cambiarDeGrupo = async (idGrupo) => {
      if (!usuario) return;
      setGrupoActual(idGrupo); 
      ServicioGrupos.cambiarGrupoActual(usuario.uid, idGrupo).catch(console.error);
  };

  const actualizarNombreLista = async (idGrupo, nuevoNombre) => {
      try {
          await ServicioGrupos.actualizarNombreGrupo(idGrupo, nuevoNombre);
          
          const grupos = await ServicioGrupos.obtenerMisGrupos(usuario.uid);
          setMisGrupos(grupos);
          
          if (grupoActual === idGrupo) {
              setInfoGrupo(prev => ({ ...prev, nombre: nuevoNombre }));
          }
          return true;
      } catch (e) {
          console.error(e);
          return false;
      }
  };

  const salirDeLista = async (idGrupo) => {
      if (!usuario) return;
      if (confirm("¿Seguro que quieres borrar/salir de esta lista?")) { 
          try {
              await ServicioGrupos.salirDelGrupo(usuario.uid, idGrupo);
              
              const gruposRestantes = await ServicioGrupos.obtenerMisGrupos(usuario.uid);
              setMisGrupos(gruposRestantes);

              if (grupoActual === idGrupo) {
                  const siguiente = gruposRestantes.length > 0 ? gruposRestantes[0].id : null;
                  setGrupoActual(siguiente);
                  if (siguiente) {
                     ServicioGrupos.cambiarGrupoActual(usuario.uid, siguiente);
                  }
              }
              return true;
          } catch (e) {
              console.error(e);
              alert("Error al salir del grupo");
              return false;
          }
      }
  };

  const refrescarGrupos = async () => {
    if (!usuario) return;
    const grupos = await ServicioGrupos.obtenerMisGrupos(usuario.uid);
    setMisGrupos(grupos);
  };

  // === PERFIL ===
  const actualizarPerfil = async (datos) => {
      if (!usuario) return;
      try {
          // Actualización optimista
          setPerfil(prev => ({ ...prev, ...datos }));
          
          await ServicioGrupos.actualizarPerfilUsuario(usuario.uid, datos);
          return true;
      } catch (e) {
          console.error(e);
          return false;
      }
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
      usuario, 
      perfil,
      enLinea, // Nuevo
      actualizarPerfil,
      listaNecesidades,
      carrito,
      agregarNecesidad,
      eliminarNecesidad,
      agregarProducto: agregarProductoAlCarrito,
      eliminarProducto: eliminarDelCarrito,
      limpiarCarrito,
      cerrarCompra,
      obtenerProductosPrevios,
      totalGasto,
      presupuesto,
      setPresupuesto,
      tema,
      fijarTema,
      historialCompras,
      cargandoDatos,
      
      grupoActual, 
      infoGrupo,
      misGrupos, 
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
