import { createContext, useContext, useState, useEffect } from 'react';
import { ServicioCompras } from '../services/servicio.compras';
import { auth } from '../services/firebase.config';
import { onAuthStateChanged } from 'firebase/auth';

const ContextoCompras = createContext();

// eslint-disable-next-line react-refresh/only-export-components, react-hooks/rules-of-hooks
export const usarCompras = () => useContext(ContextoCompras);

export const ProveedorCompras = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [cargandoDatos, setCargandoDatos] = useState(false);
  
  // Estado para el presupuesto
  const [presupuesto, setPresupuesto] = useState(() => {
    return parseFloat(localStorage.getItem('intelinow_presupuesto')) || 0;
  });

  // Estado para el tema (Oscuro/Claro)
  const [tema, fijarTema] = useState(() => {
    return localStorage.getItem('intelinow_theme') || 'light';
  });

  // Efecto para aplicar el tema al body
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', tema);
    localStorage.setItem('intelinow_theme', tema);
  }, [tema]);

  // Actualizar presupuesto en localStorage
  useEffect(() => {
    localStorage.setItem('intelinow_presupuesto', presupuesto);
  }, [presupuesto]);

  // Estado para la lista de necesidades
  const [listaNecesidades, setListaNecesidades] = useState(() => {
    const guardado = localStorage.getItem("intelinow_necesidades");
    return guardado ? JSON.parse(guardado) : [];
  });

  // Estado para el carrito
  const [carrito, setCarrito] = useState(() => {
    const guardado = localStorage.getItem("intelinow_carrito");
    return guardado ? JSON.parse(guardado) : [];
  });

  // Estado para el historial de compras
  const [historialCompras, setHistorialCompras] = useState([]);

  // Detectar usuario
  useEffect(() => {
    const desuscribir = onAuthStateChanged(auth, (usuarioActual) => {
      setUsuario(usuarioActual);
    });
    return () => desuscribir();
  }, []);

  // Cargar datos al iniciar o cambiar usuario
  useEffect(() => {
    let montado = true;

    const cargarDatos = async () => {
      if (!usuario) {
        setListaNecesidades([]);
        setHistorialCompras([]);
        return;
      }

      setCargandoDatos(true);
      try {
        console.log("Cargando datos remotos para", usuario.uid);
        const [necesidades, historial] = await Promise.all([
          ServicioCompras.obtenerNecesidades(usuario.uid),
          ServicioCompras.obtenerHistorial(usuario.uid)
        ]);
        if (montado) {
          setListaNecesidades(necesidades);
          
          setHistorialCompras(prev => {
             // 1. Identificar tickets temporales pendientes
             const ticketsTemp = prev.filter(t => typeof t.id === 'string' && t.id.startsWith('temp-'));
             
             // 2. Safe Merge: Si history trae ticket con misma FECHA, es el mismo.
             const tiemposHistorial = new Set(historial.map(h => h.fecha));
             const unicosTemps = ticketsTemp.filter(t => !tiemposHistorial.has(t.fecha));
             
             return [...unicosTemps, ...historial];
          });
        }
      } catch (error) {
        console.error("Error cargando datos", error);
      } finally {
        if (montado) setCargandoDatos(false);
      }
    };

    cargarDatos();

    return () => { montado = false; };
  }, [usuario]); 

  // Persistir carrito localmente
  useEffect(() => {
    localStorage.setItem("intelinow_carrito", JSON.stringify(carrito));
  }, [carrito]); 
  

  // Acciones conectadas a Firebase
  const agregarNecesidad = async (item) => {
    const nuevaNecesidad = { id: Date.now(), texto: item, completado: false }; 
    // Actualización optimista
    setListaNecesidades(prev => [nuevaNecesidad, ...prev]);
    
    if (usuario) {
      try {
        await ServicioCompras.agregarNecesidad(usuario.uid, item);
      } catch (error) {
        console.error("Error sync necesidad", error);
      }
    }
  };

  const eliminarNecesidad = async (id) => {
    setListaNecesidades(prev => prev.filter(i => i.id !== id));

    try {
        if (typeof id === 'string') {
            await ServicioCompras.eliminarNecesidad(id);
        }
    } catch (e) { console.error(e); }
  };

  const agregarProductoAlCarrito = (producto) => {
    setCarrito((prev) => [
      ...prev,
      { ...producto, id: crypto.randomUUID(), fecha: new Date().toISOString() },
    ]);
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
     
     const totalGasto = carrito.reduce(
        (acc, item) => acc + parseFloat(item.precio) * parseFloat(item.cantidad || 1), 0
     );

     const nuevaCompra = {
       fecha: new Date().toISOString(),
       productos: [...carrito],
       total: totalGasto
     };

     // 1. Optimismo Local
     const compraOptimista = { ...nuevaCompra, id: `temp-${Date.now()}` };
     setHistorialCompras(prev => [compraOptimista, ...prev]);
     
     setCarrito([]);

     if (usuario) {
        try {
           // 2. Guardar en Firebase
           await ServicioCompras.guardarCompra(usuario.uid, nuevaCompra);
        } catch (error) {
            console.error("Error guardando compra en Firebase", error);
            alert("Tu ticket se guardó localmente pero falló la sincronización nube.");
        }
     }
     
     return nuevaCompra;
  };

  const obtenerProductosPrevios = () => {
    const nombres = new Set();
    historialCompras.forEach(compra => {
        compra.productos.forEach(p => nombres.add(p.descripcion));
    });
    listaNecesidades.forEach(n => nombres.add(n.texto));
    
    return Array.from(nombres);
  };

  // Cálculos para exponer
  const totalGasto = carrito.reduce(
    (acc, item) =>
      acc + parseFloat(item.precio) * parseFloat(item.cantidad || 1),
    0
  );

  return (
    <ContextoCompras.Provider value={{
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
      cargandoDatos
    }}>
      {children}
    </ContextoCompras.Provider>
  );
};
