/**
 * Valida si un string tiene formato de email válido.
 * @param {string} email 
 * @returns {boolean}
 */
export const validarEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

/**
 * Valida si una contraseña es fuerte.
 * Requisitos: 8+ caracteres, 1 Mayúscula, 1 Minúscula, 1 Número y 1 Símbolo.
 * @param {string} password 
 * @returns {boolean}
 */
export const validarPasswordFuerte = (password) => {
  const regexFuerte = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
  return regexFuerte.test(password);
};
