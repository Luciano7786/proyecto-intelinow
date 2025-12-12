/**
 * Formatea un número como moneda argentina (ARS).
 * @param {number} valor - El valor numérico a formatear.
 * @returns {string} - El valor formateado como moneda (ej: $ 1.250,00).
 */
export const formatearMoneda = (valor) => {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 2
  }).format(valor);
};

/**
 * Formatea una fecha ISO o timestamp a un formato legible local.
 * @param {string|number|Date} fecha - La fecha a formatear.
 * @returns {string} - La fecha formateada (ej: 12/12/2025 15:30).
 */
export const formatearFecha = (fecha) => {
  if (!fecha) return 'Fecha desconocida';
  const fechaObj = new Date(fecha);
  
  if (isNaN(fechaObj.getTime())) return 'Fecha inválida';

  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(fechaObj);
};
