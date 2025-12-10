import { db } from './firebase.config';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  deleteDoc, 
  doc
} from 'firebase/firestore';

const COLECCION_NECESIDADES = 'necesidades';
const COLECCION_HISTORIAL = 'historial';

export const ServicioCompras = {
  // === NECESIDADES ===
  
  // Obtener lista de necesidades de un usuario
  obtenerNecesidades: async (idUsuario) => {
    try {
      const q = query(collection(db, COLECCION_NECESIDADES), where("userId", "==", idUsuario));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error("Error al obtener necesidades:", error);
      return [];
    }
  },

  // Agregar necesidad
  agregarNecesidad: async (idUsuario, texto) => {
    try {
      const docRef = await addDoc(collection(db, COLECCION_NECESIDADES), {
        userId: idUsuario,
        texto,
        completado: false, // Podríamos traducir a español en base de datos, pero rompe compatibilidad. Mantendremos keys de DB en inglés si es 'userId', etc. pero aquí es una decisión.
        // El usuario pidió "todo código en inglés renombrarlo a español".
        // Renombrar campos de base de datos es riesgoso si ya hay datos producción.
        // ASUMIRÉ que las llaves del objeto de base de datos se quedan en inglés (userId, createdAt, etc) por estándar técnico, 
        // pero las funciones y variables locales sí se traducen.
        createdAt: new Date().toISOString()
      });
      return { id: docRef.id, texto, userId: idUsuario, completado: false };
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

  // === HISTORIAL DE COMPRAS ===

  // Guardar una compra cerrada (ticket)
  guardarCompra: async (idUsuario, datosCompra) => {
    // datosCompra: { fecha, total, productos: [], ahorro }
    try {
      const docRef = await addDoc(collection(db, COLECCION_HISTORIAL), {
        userId: idUsuario,
        ...datosCompra,
        createdAt: new Date().toISOString()
      });
      return docRef.id;
    } catch (error) {
      console.error("Error al guardar compra:", error);
      throw error;
    }
  },

  // Obtener historial completo
  obtenerHistorial: async (idUsuario) => {
    try {
      // Ordenamos en el cliente (JavaScript)
      const q = query(collection(db, COLECCION_HISTORIAL), where("userId", "==", idUsuario));
      const snapshot = await getDocs(q);
      
      const historial = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Ordenar por fecha descendente (más reciente primero)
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
