import { createContext, useContext, useState, useEffect } from 'react';
import { ServicioCompras } from '../services/servicio.compras';
import { ServicioGrupos } from '../services/servicio.grupos';
import { ServicioStock } from '../services/servicio.stock';
import { ServicioCarrito } from '../services/servicio.carrito'; // Nuevo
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
  const [stock, setStock] = useState([]); // Nuevo estado para Stock 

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

  const [carrito, setCarrito] = useState([]);

  // AHORA PERSISTIMOS HISTORIAL TAMBIÉN
  const [historialCompras, setHistorialCompras] = useState(() => {
      try {
          const guardado = window.localStorage.getItem("intelinow_historial");
          return guardado ? JSON.parse(guardado) : [];
      } catch { return []; }
  });

  // Persistir Historial
  useEffect(() => {
      window.localStorage.setItem("intelinow_historial", JSON.stringify(historialCompras));
  }, [historialCompras]);

  // Persistir Carrito
  useEffect(() => {
    window.localStorage.setItem("intelinow_carrito", JSON.stringify(carrito));
  }, [carrito]);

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

                  const grupoGuardadoValido = grupos.find(g => g.id === perfilDatos.grupoActual);

                  let grupoSeleccionado = null;

                  if (grupoGuardadoValido) {
                      grupoSeleccionado = perfilDatos.grupoActual;
                      // Intentar migración sin bloquear la app si falla por reglas legacy
                      try {
                          ServicioCompras.migrarDatosUsuarioAGrupo(usuarioActual.uid, perfilDatos.grupoActual).catch(e => console.warn("Migracion non-blocking:", e));
                      } catch (e) {
                          console.warn("Error iniciando migracion:", e);
                      }
                  } else if (grupos.length > 0) {
                      grupoSeleccionado = grupos[0].id;
                      ServicioGrupos.cambiarGrupoActual(usuarioActual.uid, grupos[0].id).catch(console.error);
                  } else {
                      // Usuario sin grupos: Crear uno por defecto
                      try {
                          const nuevoId = await ServicioGrupos.crearGrupo(usuarioActual.uid, "Mi Lista Personal");
                          grupoSeleccionado = nuevoId;
                          setMisGrupos([{
                            id: nuevoId, 
                            nombre: "Mi Lista Personal", 
                            creador: usuarioActual.uid, 
                            miembros: [usuarioActual.uid],
                            creadoEn: new Date().toISOString()
                          }]);
                      } catch (e) {
                          console.error("Error creando grupo default:", e);
                      }
                  }

                  // SETEO FINAL SEGURO
                  if (grupoSeleccionado) {
                      setGrupoActual(grupoSeleccionado);
                  } else if (grupos.length > 0) {
                      // Fallback final si la logica anterior fallo pero tenemos grupos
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
          setCarrito([]); // Limpiar carrito al salir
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

    // 3. Suscribirse a cambios en tiempo real Needs
    const desuscribirNecesidades = ServicioCompras.suscribirseNecesidades(grupoActual, (nuevasNecesidades) => {
        if (!cancelado) {
            setListaNecesidades(nuevasNecesidades);
            localStorage.setItem("intelinow_necesidades", JSON.stringify(nuevasNecesidades));
        }
    });

    const desuscribirStock = ServicioStock.suscribirseStock(grupoActual, (nuevoStock) => {
        if (!cancelado) {
            setStock(nuevoStock);
        }
    });

    // --- NUEVO: SUSCRIPCIÓN CARRITO COMPARTIDO ---
    const desuscribirCarrito = ServicioCarrito.suscribirseCarrito(grupoActual, (nuevosItems) => {
        if (!cancelado) {
            setCarrito(nuevosItems);
            // Ya no guardamos en localStorage, es cloud-first
        }
    });

    return () => {
        cancelado = true;
        desuscribirNecesidades();
        desuscribirStock();
        desuscribirCarrito();
    };
  }, [usuario, grupoActual]);

  // (Removed useEffect for localStorage carrito persistence)

  const totalGasto = carrito.reduce(
    (acc, item) =>
      acc + parseFloat(item.precio) * parseFloat(item.cantidad || 1),
    0
  );

  // Alerta de Gasto
  useEffect(() => {
      if (perfil?.preferencias?.alertaGasto && perfil?.preferencias?.activarAlerta) {
          const limite = parseFloat(perfil.preferencias.alertaGasto);
          if (totalGasto > limite && totalGasto > 0) {
               // Ya se maneja visualmente o en toast
          }
      }
  }, [totalGasto, perfil]);


  // Acciones Firebase
  const agregarNecesidad = async (item) => {
    if (!grupoActual) return;
    
    // VALIDACIÓN ANTI-DUPLICADOS GLOBAL
    // Verificamos si ya existe en la lista actual (case-insensitive)
    const existe = listaNecesidades.some(nec => 
        nec.texto.toLowerCase().trim() === item.toLowerCase().trim()
    );

    if (existe) {
        alert("¡Este producto ya está en tu lista!");
        return; // Salir sin agregar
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
    } catch (e) { console.error(e); }
  };

  const actualizarNecesidad = async (id, cantidad) => {
      // Optimista
      setListaNecesidades(prev => prev.map(i => i.id === id ? { ...i, cantidad } : i));
      try {
          await ServicioCompras.actualizarNecesidad(id, { cantidad });
      } catch (e) { console.error(e); }
  };

  const agregarProductoAlCarrito = (producto) => {
    if (!grupoActual) return;
    
    // Verificar Alerta (Cálculo optimista)
    if (perfil?.preferencias?.activarAlerta) {
        const costoProducto = parseFloat(producto.precio) * (producto.cantidad || 1);
        const nuevoTotal = totalGasto + costoProducto;
        const limite = parseFloat(perfil.preferencias.alertaGasto);
        if (nuevoTotal > limite) {
            alert(`⚠️ ALERTA DE GASTO: Superarás tu límite de $${limite}`);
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
    if (confirm("¿Estás seguro de vaciar el carrito para TODOS?")) {
      ServicioCarrito.vaciarCarrito(grupoActual);
    }
  };

  const cerrarCompra = async () => {
     if (carrito.length === 0) return;
     
     let grupoIdDestino = grupoActual;

     // === AUTO-REPARACIÓN JUST-IN-TIME ===
     // Si al momento de comprar no hay grupo (por error de carga), lo buscamos o creamos AHORA.
     if (!grupoIdDestino && usuario) {
         try {
             console.log("Autoreparando grupo para compra...");
             const grupos = await ServicioGrupos.obtenerMisGrupos(usuario.uid);
             
             if (grupos.length > 0) {
                 grupoIdDestino = grupos[0].id;
                 setGrupoActual(grupoIdDestino);
                 setMisGrupos(grupos);
                 ServicioGrupos.cambiarGrupoActual(usuario.uid, grupoIdDestino).catch(console.error);
             } else {
                 grupoIdDestino = await ServicioGrupos.crearGrupo(usuario.uid, "Mi Lista de Compras");
                 setGrupoActual(grupoIdDestino);
                 // Actualizamos lista localmente para reflejar el cambio
                 setMisGrupos([{
                    id: grupoIdDestino, 
                    nombre: "Mi Lista de Compras", 
                    creador: usuario.uid, 
                    miembros: [usuario.uid]
                 }]);
             }
         } catch (e) {
             console.error("Falló la autoreparación en cerrarCompra:", e);
         }
     }

     // === MODO PERMISIVO ===
     // Si falla la asignación de grupo, permitimos la compra IGUAL (se guarda local/optimista)
     // No bloqueamos al usuario nunca más.
     if (!grupoIdDestino) {
         console.warn("Compra realizada sin grupo asignado (Solo local)");
     }
     
     const nuevaCompra = {
       fecha: new Date().toISOString(),
       productos: [...carrito],
       total: totalGasto
     };

     const compraOptimista = { ...nuevaCompra, id: `temp-${self.crypto.randomUUID()}` };
     setHistorialCompras(prev => [compraOptimista, ...prev]);
     setCarrito([]);

     if (usuario && grupoIdDestino) {
     try {
           // Usamos el ID resuelto, no la variable de estado que podría no haberse actualizado aún
           await ServicioCompras.guardarCompra(grupoIdDestino, nuevaCompra, usuario.uid);
           
           // ACTUALIZACIÓN DE STOCK
           // Incrementamos stock para cada producto comprado
           carrito.forEach(producto => {
               // Enviar la cantidad comprada para sumar al stock
               const cantidadComprada = parseFloat(producto.cantidad || 1);
               ServicioStock.incrementarStock(grupoIdDestino, producto, cantidadComprada);
           });

            // 2. LIMPIEZA DE LISTA DE NECESIDADES ("Lista de Compras")
            // Al finalizar compra, el usuario espera una "Lista Limpia"
            // Vaciamos toda la lista de necesidades del grupo
            await ServicioCompras.vaciarNecesidades(grupoIdDestino);
            
            // PEQUEÑO DELAY para asegurar propagación antes del próximo refresco
            await new Promise(r => setTimeout(r, 500));
            setListaNecesidades([]); // Actualizamos estado local inmediatamente

            // 3. VACIAR CARRITO COMPARTIDO (Para todos)
            await ServicioCarrito.vaciarCarrito(grupoIdDestino);

            // 4. ACTUALIZAR HISTORIAL
            const historialActualizado = await ServicioCompras.obtenerHistorial(grupoIdDestino);
            setHistorialCompras(historialActualizado);
           
           // Si cambiamos de grupo "silenciosamente" (auto-reparación), avisamos al UI global
           if (grupoIdDestino !== grupoActual) {
               setGrupoActual(grupoIdDestino);
               refrescarGrupos(); 
           }
        } catch (error) {
            console.error("Error guardando compra en Firebase", error);
        }
     }
     
     // Siempre retornamos éxito al usuario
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

  const actualizarStock = async (producto, cantidad, unidad) => {
      if (!grupoActual) return;
      try {
          await ServicioStock.actualizarStock(grupoActual, producto, cantidad, unidad);
      } catch (e) {
          console.error(e);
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
      actualizarNecesidad,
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
      stock, 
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
