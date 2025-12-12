import { db } from './firebase.config';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  deleteDoc, 
  doc,
  onSnapshot,
  writeBatch,
  updateDoc
} from 'firebase/firestore';

const COLECCION_NECESIDADES = 'necesidades';
const COLECCION_HISTORIAL = 'historial';

export const ServicioCompras = {
  // === NECESIDADES (TIEMPO REAL) ===
  
  // Suscribirse a lista de necesidades de un GRUPO
  suscribirseNecesidades: (idGrupo, callback) => {
    if (!idGrupo) return () => {};

    const consulta = query(
        collection(db, COLECCION_NECESIDADES), 
        where("groupId", "==", idGrupo) 
    );

    // onSnapshot devuelve una función para desuscribirse
    const desuscribir = onSnapshot(consulta, (instantanea) => {
      const necesidades = instantanea.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      callback(necesidades);
    });

    return desuscribir;
  },

  // Método Legacy para migration o carga inicial si se requiere
  obtenerNecesidadesLegacy: async (idUsuario) => {
    try {
      const consulta = query(collection(db, COLECCION_NECESIDADES), where("userId", "==", idUsuario));
      const instantanea = await getDocs(consulta);
      return instantanea.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error("Error al obtener necesidades legacy:", error);
      return [];
    }
  },

  // Agregar necesidad a un GRUPO
  agregarNecesidad: async (idGrupo, texto, idUsuarioCreador) => {
    try {
      const docRef = await addDoc(collection(db, COLECCION_NECESIDADES), {
        groupId: idGrupo,     
        createdBy: idUsuarioCreador,
        texto,
        cantidad: 1, // Default
        completado: false,
        createdAt: new Date().toISOString()
      });
      return { id: docRef.id, texto, groupId: idGrupo, completado: false, cantidad: 1 };
    } catch (error) {
      console.error("Error al agregar necesidad:", error);
      throw error;
    }
  },

  // Actualizar necesidad (cantidad u otros campos)
  actualizarNecesidad: async (id, datos) => {
    try {
        const docRef = doc(db, COLECCION_NECESIDADES, id);
        await updateDoc(docRef, datos);
    } catch (error) {
        console.error("Error actualizando necesidad:", error);
        throw error;
    }
  },

  // Eliminar necesidad
  eliminarNecesidad: async (id) => {
    try {
      await deleteDoc(doc(db, COLECCION_NECESIDADES, id));
    } catch (error) {
      console.error("Error al eliminar necesidad:", error);
      throw error;
    }
  },

  // Vaciar lista de necesidades de un grupo
  vaciarNecesidades: async (idGrupo) => {
    if (!idGrupo) return;
    try {
        const consulta = query(collection(db, COLECCION_NECESIDADES), where("groupId", "==", idGrupo));
        const instantanea = await getDocs(consulta);
        
        if (instantanea.empty) return; // Nada que borrar

        const lote = writeBatch(db);
        instantanea.docs.forEach((doc) => {
            lote.delete(doc.ref);
        });

        await lote.commit();
    } catch (error) {
        console.error("Error al vaciar necesidades:", error);
        throw error;
    }
  },

  // Método para MIGRAR datos de un usuario a un grupo
  migrarDatosUsuarioAGrupo: async (idUsuario, idGrupo) => {
    try {
        const consulta = query(collection(db, COLECCION_NECESIDADES), where("userId", "==", idUsuario));
        const instantanea = await getDocs(consulta);
        
        const lote = writeBatch(db);
        let contador = 0;

        instantanea.docs.forEach((documento) => {
            const data = documento.data();
            // Solo migrar si no tiene groupId asignado
            if (!data.groupId) {
                const docRef = doc(db, COLECCION_NECESIDADES, documento.id);
                // Mantenemos userId pero agregamos groupId
                lote.update(docRef, { 
                    groupId: idGrupo
                });
                contador++;
            }
        });
        
        if (contador > 0) {
            await lote.commit();
            console.log(`Se migraron ${contador} items al grupo ${idGrupo}`);
        }
    } catch (e) {
        console.error("Error migrando datos:", e);
    }
  },

  // === HISTORIAL DE COMPRAS (GRUPO) ===

  // Guardar una compra cerrada (ticket) en el grupo
  guardarCompra: async (idGrupo, datosCompra, idUsuario) => {
    try {
      const docRef = await addDoc(collection(db, COLECCION_HISTORIAL), {
        groupId: idGrupo,
        createdBy: idUsuario,
        ...datosCompra,
        createdAt: new Date().toISOString()
      });
      return docRef.id;
    } catch (error) {
      console.error("Error al guardar compra:", error);
      throw error;
    }
  },

  // Obtener historial completo del grupo
  obtenerHistorial: async (idGrupo) => {
    try {
      if (!idGrupo) return [];

      const q = query(collection(db, COLECCION_HISTORIAL), where("groupId", "==", idGrupo));
      const snapshot = await getDocs(q);
      
      const historial = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      return historial.sort((a, b) => {
          const fechaA = new Date(a.fecha || 0);
          const fechaB = new Date(b.fecha || 0);
          return fechaB - fechaA;
      });
      
    } catch (error) {
      console.error("Error al obtener historial:", error);
      return [];
    }
  }
};
