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
  writeBatch
} from 'firebase/firestore';

const COLECCION_NECESIDADES = 'necesidades';
const COLECCION_HISTORIAL = 'historial';

export const ServicioCompras = {
  // === NECESIDADES (TIEMPO REAL) ===
  
  // Suscribirse a lista de necesidades de un GRUPO
  suscribirseNecesidades: (idGrupo, callback) => {
    if (!idGrupo) return () => {};

    const q = query(
        collection(db, COLECCION_NECESIDADES), 
        where("groupId", "==", idGrupo) 
    );

    // onSnapshot devuelve una función para desuscribirse
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const necesidades = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      callback(necesidades);
    });

    return unsubscribe;
  },

  // Método Legacy para migration o carga inicial si se requiere
  obtenerNecesidadesLegacy: async (idUsuario) => {
    try {
      const q = query(collection(db, COLECCION_NECESIDADES), where("userId", "==", idUsuario));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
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
        completado: false,
        createdAt: new Date().toISOString()
      });
      return { id: docRef.id, texto, groupId: idGrupo, completado: false };
    } catch (error) {
      console.error("Error al agregar necesidad:", error);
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

  // Método para MIGRAR datos de un usuario a un grupo
  migrarDatosUsuarioAGrupo: async (idUsuario, idGrupo) => {
    try {
        const q = query(collection(db, COLECCION_NECESIDADES), where("userId", "==", idUsuario));
        const snapshot = await getDocs(q);
        
        const batch = writeBatch(db);
        let count = 0;

        snapshot.docs.forEach((documento) => {
            const data = documento.data();
            // Solo migrar si no tiene groupId asignado
            if (!data.groupId) {
                const docRef = doc(db, COLECCION_NECESIDADES, documento.id);
                // Mantenemos userId pero agregamos groupId
                batch.update(docRef, { 
                    groupId: idGrupo
                });
                count++;
            }
        });
        
        if (count > 0) {
            await batch.commit();
            console.log(`Se migraron ${count} items al grupo ${idGrupo}`);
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
