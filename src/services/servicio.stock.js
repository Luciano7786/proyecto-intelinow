import { db } from './firebase.config';
import { 
  collection, 
  doc, 
  setDoc, 
  query, 
  where, 
  onSnapshot,
  increment,
  getDocs
} from 'firebase/firestore';

const COLECCION_STOCK = 'stock';

export const ServicioStock = {
  // Suscribirse a los cambios de stock de un grupo
  suscribirseStock: (idGrupo, callback) => {
    if (!idGrupo) return () => {};

    const consulta = query(
        collection(db, COLECCION_STOCK), 
        where("groupId", "==", idGrupo) 
    );

    const desuscribir = onSnapshot(consulta, (instantanea) => {
      const items = instantanea.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      callback(items);
    });

    return desuscribir;
  },

  // Actualizar o crear un item de stock
  // Usamos el nombre normalizado como parte del ID o busqueda para evitar duplicados visuales
  actualizarStock: async (idGrupo, producto, cantidad, unidad = 'unidad') => {
    if (!idGrupo || !producto) return;
    
    try {
        const term = (producto.nombre || producto.descripcion).toLowerCase().trim();
        let idStock = producto.id || producto.idStock; // Intentar obtener ID si viene

        // Si no tenemos ID, buscamos si ya existe por nombre para evitar duplicados
        if (!idStock) {
             const q = query(collection(db, COLECCION_STOCK), 
                 where("groupId", "==", idGrupo), 
                 where("nombreNormalizado", "==", term));
             
             const snapshot = await getDocs(q);
             if (!snapshot.empty) {
                 idStock = snapshot.docs[0].id;
             } else {
                 idStock = `stock-${crypto.randomUUID()}`;
             }
        }

        const docRef = doc(db, COLECCION_STOCK, idStock);
        
        await setDoc(docRef, {
            groupId: idGrupo,
            nombre: producto.nombre || producto.descripcion, 
            nombreNormalizado: term,
            cantidad: parseFloat(cantidad),
            unidad,
            ultimaActualizacion: new Date().toISOString()
        }, { merge: true });
        
        return idStock;
    } catch (error) {
        console.error("Error actualizando stock:", error);
        throw error;
    }
  },

  incrementarStock: async (idGrupo, producto, cantidad) => {
      if (!idGrupo || !producto) return;
      
      try {
          const term = (producto.nombre || producto.descripcion).toLowerCase().trim();
          let idStock = producto.idStock; 
          
          if (!idStock) {
             const q = query(collection(db, COLECCION_STOCK), 
                 where("groupId", "==", idGrupo), 
                 where("nombreNormalizado", "==", term));
             
             const snapshot = await getDocs(q);
             if (!snapshot.empty) {
                 idStock = snapshot.docs[0].id;
             } else {
                 idStock = `stock-${crypto.randomUUID()}`;
             }
          }
  
          const docRef = doc(db, COLECCION_STOCK, idStock);
  
          await setDoc(docRef, {
              groupId: idGrupo,
              nombre: producto.nombre || producto.descripcion,
              nombreNormalizado: term,
              cantidad: increment(parseFloat(cantidad)),
              ultimaActualizacion: new Date().toISOString()
          }, { merge: true });
  
      } catch (error) {
          console.error("Error incrementando stock:", error);
      }
  }
};
