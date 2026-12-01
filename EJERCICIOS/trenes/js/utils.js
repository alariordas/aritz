'use strict';

/**
 * Utilidades compartidas.
 */
const Utils = Object.freeze({
  /**
   * Normaliza un texto para comparaciones: quita espacios sobrantes,
   * pasa a minúsculas y elimina tildes ("  Cercanías " → "cercanias").
   */
  normalizar(texto) {
    return String(texto ?? '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase();
  },

  /** Genera un id único (usa crypto.randomUUID si está disponible). */
  generarId() {
    if (globalThis.crypto && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  },

  /** Formatea un número con separadores españoles. */
  formatearNumero(valor, decimales = 0) {
    return new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales,
    }).format(valor);
  },
});
