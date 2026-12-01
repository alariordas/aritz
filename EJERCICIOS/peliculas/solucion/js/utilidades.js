'use strict';

/** Funciones auxiliares sin estado. */
const Utilidades = Object.freeze({
  /** "  CIENCIA Ficción " → "ciencia ficcion" (sin tildes, minúsculas, espacios limpios). */
  normalizar(texto) {
    return String(texto ?? '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase();
  },

  nuevoId() {
    return globalThis.crypto?.randomUUID?.()
      ?? `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  },

  numero(valor, decimales = 0) {
    return new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales,
    }).format(valor);
  },

  /** 125 → "2 h 05 min" */
  duracion(minutos) {
    const h = Math.floor(minutos / 60);
    const m = Math.round(minutos % 60);
    return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
  },
});
