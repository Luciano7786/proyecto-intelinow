import { auth } from './firebase.config';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';

export const ServicioAutenticacion = {
  // Registro de nuevo usuario
  registrarUsuario: async (email, password) => {
    try {
      const credencialUsuario = await createUserWithEmailAndPassword(auth, email, password);
      return credencialUsuario.user;
    } catch (error) {
      throw _manejarError(error);
    }
  },

  // Login de usuario existente
  iniciarSesion: async (email, password) => {
    try {
      const credencialUsuario = await signInWithEmailAndPassword(auth, email, password);
      return credencialUsuario.user;
    } catch (error) {
      throw _manejarError(error);
    }
  },

  // Cerrar sesión
  cerrarSesion: async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error al cerrar sesión", error);
    }
  },

  // Observador de estado de sesión
  suscribirseCambiosAuth: (callback) => {
    return onAuthStateChanged(auth, callback);
  }
};

// Helper interno para mensajes de error amigables
const _manejarError = (error) => {
  console.error("Firebase Auth Error:", error.code, error.message); // Log para debug
  
  let mensaje = "Ocurrió un error inesperado.";
  if (error.code === 'auth/email-already-in-use') mensaje = "Este correo ya está registrado.";
  if (error.code === 'auth/invalid-email') mensaje = "El correo no es válido.";
  if (error.code === 'auth/weak-password') mensaje = "La contraseña es muy débil (mínimo 6 caracteres).";
  if (error.code === 'auth/wrong-password') mensaje = "Credenciales incorrectas (Contraseña).";
  if (error.code === 'auth/operation-not-allowed') mensaje = "El registro por correo no está habilitado en Firebase Console.";
  
  // Si no coincide con ninguno, mostramos el código técnico para debug
  if (mensaje === "Ocurrió un error inesperado.") {
      mensaje = `Error inesperado: ${error.code}`;
  }
  
  return new Error(mensaje);
};
