import { db } from './firebase.config';
import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  arrayUnion, 
  arrayRemove,
  collection,
  addDoc
} from 'firebase/firestore';

const COLECCION_USUARIOS = 'users_profile'; 
const COLECCION_GRUPOS = 'groups';

export const ServicioGrupos = {
  // Obtener perfil de usuario 
  obtenerPerfil: async (uid) => {
    try {
      const docRef = doc(db, COLECCION_USUARIOS, uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data();
      } else {
        return null;
      }
    } catch (error) {
      console.error("Error al obtener perfil:", error);
      throw error;
    }
  },

  // Crear perfil inicial y grupo personal
  inicializarUsuario: async (uid, email) => {
    try {
      // 1. Crear Grupo Personal
      const grupoRef = await addDoc(collection(db, COLECCION_GRUPOS), {
        nombre: "Mi Lista Personal",
        creador: uid,
        miembros: [uid],
        creadoEn: new Date().toISOString()
      });

      // 2. Crear Perfil de Usuario vinvulado al grupo
      await setDoc(doc(db, COLECCION_USUARIOS, uid), {
        email,
        grupoActual: grupoRef.id,
        grupos: [grupoRef.id]
      });

      return grupoRef.id;
    } catch (error) {
      console.error("Error al inicializar usuario:", error);
      throw error;
    }
  },

  // Unirse a un grupo existente
  unirseAGrupo: async (uid, idGrupo) => {
    try {
      const grupoRef = doc(db, COLECCION_GRUPOS, idGrupo);
      const grupoSnap = await getDoc(grupoRef);
      
      if (!grupoSnap.exists()) {
        throw new Error("El código de grupo no existe");
      }

      await updateDoc(grupoRef, {
        miembros: arrayUnion(uid)
      });

      const usuarioRef = doc(db, COLECCION_USUARIOS, uid);
      await setDoc(usuarioRef, {
        grupos: arrayUnion(idGrupo),
        grupoActual: idGrupo 
      }, { merge: true });

      return true;
    } catch (error) {
      console.error("Error al unirse al grupo:", error);
      throw error;
    }
  },

  // Obtener información del grupo actual
  obtenerInfoGrupo: async (idGrupo) => {
    try {
      const docRef = doc(db, COLECCION_GRUPOS, idGrupo);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      }
      return null;
    } catch (error) {
      console.error("Error obtener info grupo:", error);
      return null;
    }
  },

  // Obtener todos los grupos a los que pertenece el usuario
  obtenerMisGrupos: async (uid) => {
    try {
        const perfilRef = doc(db, COLECCION_USUARIOS, uid);
        const perfilSnap = await getDoc(perfilRef);
        
        if (!perfilSnap.exists()) return [];

        const datos = perfilSnap.data();
        const listaIds = datos.grupos || [];
        
        if (listaIds.length === 0) return [];

        // Usamos map con catch individual para que un error de permisos en un grupo 
        // no falle toda la carga (Promise.all fail-fast).
        const promesas = listaIds.map(async (id) => {
            try {
                return await getDoc(doc(db, COLECCION_GRUPOS, id));
            } catch (e) {
                console.warn(`No se pudo cargar grupo ${id}`, e);
                return null;
            }
        });

        const snapshots = await Promise.all(promesas);

        return snapshots
            .filter(snap => snap && snap.exists())
            .map(snap => ({ id: snap.id, ...snap.data() }));

    } catch (error) {
        console.error("Error obteniendo mis grupos:", error);
        return [];
    }
  },

  // Crear un nuevo grupo 
  crearGrupo: async (uid, nombreGrupo) => {
    try {
        const grupoRef = await addDoc(collection(db, COLECCION_GRUPOS), {
            nombre: nombreGrupo,
            creador: uid,
            miembros: [uid],
            creadoEn: new Date().toISOString()
        });

        const usuarioRef = doc(db, COLECCION_USUARIOS, uid);
        await setDoc(usuarioRef, {
            grupos: arrayUnion(grupoRef.id),
            grupoActual: grupoRef.id 
        }, { merge: true });

        return grupoRef.id;
    } catch (error) {
        console.error("Error creando grupo:", error);
        throw error;
    }
  },

  // Cambiar el grupo actual del usuario
  cambiarGrupoActual: async (uid, idGrupo) => {
      try {
        const usuarioRef = doc(db, COLECCION_USUARIOS, uid);
        await updateDoc(usuarioRef, {
            grupoActual: idGrupo
        });
      } catch (error) {
          console.error("Error cambiando grupo:", error);
          throw error;
      }
  },

  // === CRUD LISTAS ===

  actualizarNombreGrupo: async (idGrupo, nuevoNombre) => {
      try {
          const grupoRef = doc(db, COLECCION_GRUPOS, idGrupo);
          await updateDoc(grupoRef, {
              nombre: nuevoNombre
          });
      } catch (error) {
          console.error("Error actualizando nombre grupo:", error);
          throw error;
      }
  },

  salirDelGrupo: async (uid, idGrupo) => {
      try {
          const grupoRef = doc(db, COLECCION_GRUPOS, idGrupo);
          await updateDoc(grupoRef, {
              miembros: arrayRemove(uid)
          });

          const usuarioRef = doc(db, COLECCION_USUARIOS, uid);
          await updateDoc(usuarioRef, {
              grupos: arrayRemove(idGrupo)
          });
      } catch (error) {
          console.error("Error saliendo del grupo:", error);
          throw error;
      }
  },

  // === PERFIL USUARIO ===
  actualizarPerfilUsuario: async (uid, datos) => {
      try {
          const usuarioRef = doc(db, COLECCION_USUARIOS, uid);
          await updateDoc(usuarioRef, datos);
      } catch (error) {
          console.error("Error actualizando perfil usuario:", error);
          throw error;
      }
  }
};
