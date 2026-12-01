'use strict';

/** Modelo: una película de la videoteca. */
class Pelicula {
  static GENEROS = Object.freeze(['Acción', 'Comedia', 'Drama', 'Ciencia ficción', 'Terror', 'Animación']);

  constructor({ id = Utilidades.nuevoId(), titulo, genero, duracion, puntuacion, vista = false, creada = Date.now() }) {
    this.id = id;
    this.titulo = String(titulo).trim().replace(/\s+/g, ' ');
    this.genero = genero;
    this.duracion = Number(duracion);
    this.puntuacion = Number(puntuacion);
    this.vista = Boolean(vista);
    this.creada = Number(creada);
  }

  /** Devuelve una copia con cambios (no muta el original → facilita deshacer). */
  con(cambios) {
    return new Pelicula({ ...this, ...cambios, id: this.id, creada: this.creada });
  }

  /** Objeto plano → Pelicula, o null si los datos no son válidos. */
  static desdeObjeto(obj) {
    if (!obj || typeof obj !== 'object') return null;
    return Object.keys(Pelicula.validar(obj)).length === 0 ? new Pelicula(obj) : null;
  }

  /** @returns {Object} campo → mensaje (vacío si todo es correcto) */
  static validar({ titulo, genero, duracion, puntuacion }) {
    const errores = {};
    const vacio = (v) => v === '' || v === null || v === undefined;

    const t = String(titulo ?? '').trim();
    if (!t) errores.titulo = 'El título es obligatorio.';
    else if (t.length > 60) errores.titulo = 'Máximo 60 caracteres.';

    if (!Pelicula.GENEROS.includes(genero)) errores.genero = 'Elige un género de la lista.';

    const d = Number(duracion);
    if (vacio(duracion)) errores.duracion = 'La duración es obligatoria.';
    else if (!Number.isInteger(d) || d < 30 || d > 300) errores.duracion = 'Entero entre 30 y 300.';

    const p = Number(puntuacion);
    if (vacio(puntuacion)) errores.puntuacion = 'La puntuación es obligatoria.';
    else if (!Number.isFinite(p) || p < 0 || p > 10) errores.puntuacion = 'Debe estar entre 0 y 10.';
    else if (Math.abs(Math.round(p * 10) - p * 10) > 1e-9) errores.puntuacion = 'Como máximo un decimal.';

    return errores;
  }
}
