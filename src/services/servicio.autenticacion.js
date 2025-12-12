import { auth } from './firebase.config';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail
} from 'firebase/auth';

// Configurar idioma español para emails de Firebase
auth.languageCode = 'es';

export const ServicioAutenticacion = {
  // Registro de nuevo usuario
  registrarUsuario: async (correo, contraseña) => {
    try {
      const credencialUsuario = await createUserWithEmailAndPassword(auth, correo, contraseña);
      return credencialUsuario.user;
    } catch (error) {
      throw _manejarError(error);
    }
  },

  // Login de usuario existente
  iniciarSesion: async (correo, contraseña) => {
    try {
      const credencialUsuario = await signInWithEmailAndPassword(auth, correo, contraseña);
      return credencialUsuario.user;
    } catch (error) {
      throw _manejarError(error);
    }
  },

  // Login con Google
  iniciarSesionGoogle: async () => {
    try {
      const proveedor = new GoogleAuthProvider();
      const resultado = await signInWithPopup(auth, proveedor);
      return resultado.user;
    } catch (error) {
      throw _manejarError(error);
    }
  },

  // Enviar email de verificación
  enviarVerificacion: async (usuario) => {
    try {
      await sendEmailVerification(usuario);
    } catch (error) {
      console.error("Error enviando email de verificación", error);
      throw error;
    }
  },

  // Enviar email de cambio de contraseña
  reestablecerPassword: async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      console.error("Error enviando reset password", error);
      throw error;
    }
  },

  // Cerrar sesión
  cerrarSesion: async () => {
      await signOut(auth);
      // LIMPIEZA SEGURA DE DATOS LOCALES
      window.localStorage.removeItem("intelinow_necesidades");
      window.localStorage.removeItem("intelinow_carrito");
      window.localStorage.removeItem("intelinow_presupuesto");
      // No borramos 'intelinow_theme' para mantener preferencia de UI
  },

  // Observador de estado de sesión
  suscribirseCambiosAuth: (callback) => {
    return onAuthStateChanged(auth, callback);
  }
};

// Helper interno para mensajes de error amigables
const _manejarError = (error) => {
  console.error("Firebase Auth Error:", error.code, error.message); // Log para debug
  
  let mensaje = "Ocurrió un error inesperado de autenticación.";
  if (error.code === 'auth/email-already-in-use') mensaje = "Este correo ya está registrado.";
  if (error.code === 'auth/invalid-email') mensaje = "El correo no es válido.";
  if (error.code === 'auth/weak-password') mensaje = "La contraseña es muy débil (mínimo 6 caracteres).";
  if (error.code === 'auth/wrong-password') mensaje = "Credenciales incorrectas.";
  if (error.code === 'auth/user-not-found') mensaje = "Credenciales incorrectas.";
  if (error.code === 'auth/popup-closed-by-user') mensaje = "Inicio de sesión cancelado por el usuario.";
  if (error.code === 'auth/cancelled-popup-request') mensaje = "Inicio de sesión cancelado por el usuario.";
  if (error.code === 'auth/operation-not-allowed') mensaje = "El proveedor (Google/Email) no está habilitado en Firebase Console.";
  if (error.code === 'auth/unauthorized-domain') mensaje = "Dominio no autorizado. Agrega este dominio en Firebase Console -> Authentication -> Settings.";
  
  // Si no coincide con ninguno, mostramos el código técnico para debug
  if (mensaje === "Ocurrió un error inesperado de autenticación.") {
      mensaje = `Error inesperado: ${error.code} - ${error.message}`;
  }
  
  return new Error(mensaje);
};
