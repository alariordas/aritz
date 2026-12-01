'use strict';

/**
 * Modelo de dominio: Tren.
 * Cada tren es un objeto con nombre, tipo, velocidad máxima y capacidad.
 */
class Tren {
  static TIPOS = Object.freeze(['Alta velocidad', 'Larga distancia', 'Media distancia', 'Cercanías', 'Regional']);

  static LIMITES = Object.freeze({
    nombre: { min: 2, max: 40 },
    velocidad: { min: 20, max: 400 },
    capacidad: { min: 1, max: 2000 },
  });

  constructor({ id = Utils.generarId(), nombre, tipo, velocidad, capacidad }) {
    this.id = id;
    this.nombre = String(nombre).trim().replace(/\s+/g, ' ');
    this.tipo = tipo;
    this.velocidad = Number(velocidad);
    this.capacidad = Number(capacidad);
  }

  /** Crea una copia con los cambios indicados (inmutabilidad). */
  con(cambios) {
    return new Tren({ ...this, ...cambios, id: this.id });
  }

  /** Reconstruye un Tren a partir de un objeto plano (p. ej. leído de LocalStorage). */
  static desdeObjeto(obj) {
    if (!obj || typeof obj !== 'object') return null;
    const errores = Tren.validar(obj);
    if (Object.keys(errores).length > 0) return null;
    return new Tren(obj);
  }

  /**
   * Valida los datos de un tren.
   * @returns {Object} mapa campo → mensaje de error (vacío si es válido)
   */
  static validar({ nombre, tipo, velocidad, capacidad }) {
    const errores = {};
    const L = Tren.LIMITES;
    const nombreLimpio = String(nombre ?? '').trim();

    if (!nombreLimpio) {
      errores.nombre = 'El nombre es obligatorio.';
    } else if (nombreLimpio.length < L.nombre.min || nombreLimpio.length > L.nombre.max) {
      errores.nombre = `Debe tener entre ${L.nombre.min} y ${L.nombre.max} caracteres.`;
    }

    if (!Tren.TIPOS.includes(tipo)) {
      errores.tipo = 'Selecciona un tipo válido.';
    }

    const validarNumero = (valor, campo, etiqueta) => {
      const vacio = valor === '' || valor === null || valor === undefined;
      const n = Number(valor);
      const { min, max } = L[campo];
      if (vacio) errores[campo] = `${etiqueta} es obligatoria.`;
      else if (!Number.isInteger(n)) errores[campo] = 'Introduce un número entero.';
      else if (n < min || n > max) errores[campo] = `Debe estar entre ${min} y ${max}.`;
    };
    validarNumero(velocidad, 'velocidad', 'La velocidad');
    validarNumero(capacidad, 'capacidad', 'La capacidad');

    return errores;
  }
}
