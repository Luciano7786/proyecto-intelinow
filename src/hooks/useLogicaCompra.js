
import { ServicioCompras } from '../services/servicio.compras';
import { ServicioStock } from '../services/servicio.stock';
import { ServicioCarrito } from '../services/servicio.carrito';
import { ServicioGrupos } from '../services/servicio.grupos';

export const useLogicaCompra = (
    usuario, 
    grupoActual, 
    carrito, 
    totalGasto, 
    setHistorialCompras, 
    setCarrito,
    setListaNecesidades,
    setGrupoActual,
    refrescarGrupos
) => {
    
  const cerrarCompra = async () => {
     if (carrito.length === 0) return;
     
     let grupoIdDestino = grupoActual;

     // Autoreparación si no hay grupo asignado
     if (!grupoIdDestino && usuario) {
         try {
             // Lógica de fallback para obtener un grupo
             const grupos = await ServicioGrupos.obtenerMisGrupos(usuario.uid);
             if (grupos.length > 0) {
                 grupoIdDestino = grupos[0].id;
             }
         } catch (e) { console.error(e); }
     }
     
     const nuevaCompra = {
       fecha: new Date().toISOString(),
       productos: [...carrito],
       total: totalGasto
     };

     // Update Optimista
     const compraOptimista = { ...nuevaCompra, id: `temp-${self.crypto.randomUUID()}` };
     setHistorialCompras(prev => [compraOptimista, ...prev]);
     setCarrito([]);

     if (usuario && grupoIdDestino) {
     try {
           await ServicioCompras.guardarCompra(grupoIdDestino, nuevaCompra, usuario.uid);
           
           // Descontar Stock
           carrito.forEach(producto => {
               const cantidadComprada = parseFloat(producto.cantidad || 1);
               ServicioStock.incrementarStock(grupoIdDestino, producto, cantidadComprada);
           });

            // Limpiar Listas
            await ServicioCompras.vaciarNecesidades(grupoIdDestino);
            
            // Pequeña espera para UX
            await new Promise(r => setTimeout(r, 500));
            setListaNecesidades([]); 

            await ServicioCarrito.vaciarCarrito(grupoIdDestino);
            
            // Recargar historial real (con IDs de servidor)
            const historialActualizado = await ServicioCompras.obtenerHistorial(grupoIdDestino);
            setHistorialCompras(historialActualizado);
           
           // Cambio de grupo si fue autoreparado
           if (grupoIdDestino !== grupoActual) {
               setGrupoActual(grupoIdDestino);
               refrescarGrupos(); 
           }
        } catch (error) {
            console.error("Error guardando compra en Firebase", error);
            // Idealmente aquí rollbackearíamos el update optimista o mostraríamos un Toast de error
        }
     }
     return nuevaCompra;
  };

  return { cerrarCompra };
};
