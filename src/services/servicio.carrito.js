import { db } from './firebase.config';
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  deleteDoc, 
  getDocs,
  writeBatch
} from 'firebase/firestore';

const COLECCION_GRUPOS = 'groups';
const SUBCOLECCION_CARRITO = 'cart';

export const ServicioCarrito = {
  
  /**
   * Suscribe a cambios en tiempo real del carrito de un grupo
   * @param {string} groupId 
   * @param {function} callback (items) => void
   * @returns {function} unsubscribe
   */
  suscribirseCarrito: (groupId, callback) => {
    if (!groupId) return () => {};

    const colRef = collection(db, COLECCION_GRUPOS, groupId, SUBCOLECCION_CARRITO);
    
    // onSnapshot devuelve la función de desuscripción
    return onSnapshot(colRef, (snapshot) => {
        const items = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        callback(items);
    }, (error) => {
        console.error("Error suscribiendo al carrito:", error);
    });
  },

  /**
   * Agrega o actualiza un producto en el carrito compartido
   */
  agregarProducto: async (groupId, producto) => {
    if (!groupId || !producto) return;

    try {
        // Usamos el ID del producto si existe, o generamos uno basado en el nombre para evitar duplicados visuales accidentales si fuera necesario
        // Pero idealmente el producto ya viene con ID único (ej: ID de stock o random)
        const idItem = producto.id || crypto.randomUUID();
        const docRef = doc(db, COLECCION_GRUPOS, groupId, SUBCOLECCION_CARRITO, idItem);
        
        // Guardamos todo el objeto producto
        await setDoc(docRef, { ...producto, id: idItem }, { merge: true });
    } catch (error) {
        console.error("Error agregando al carrito:", error);
        throw error;
    }
  },

  /**
   * Elimina un producto del carrito
   */
  eliminarProducto: async (groupId, productoId) => {
    if (!groupId || !productoId) return;

    try {
        const docRef = doc(db, COLECCION_GRUPOS, groupId, SUBCOLECCION_CARRITO, productoId);
        await deleteDoc(docRef);
    } catch (error) {
        console.error("Error eliminando del carrito:", error);
        throw error;
    }
  },

  /**
   * Vacía el carrito por completo (al finalizar compra)
   */
  vaciarCarrito: async (groupId) => {
    if (!groupId) return;

    try {
        const colRef = collection(db, COLECCION_GRUPOS, groupId, SUBCOLECCION_CARRITO);
        const snapshot = await getDocs(colRef);
        
        const batch = writeBatch(db);
        snapshot.docs.forEach((doc) => {
            batch.delete(doc.ref);
        });

        await batch.commit();
    } catch (error) {
        console.error("Error vaciando carrito:", error);
        throw error;
    }
  }
};
