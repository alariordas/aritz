'use strict';

/**
 * ============================================================
 *  PATRÓN DE COMPORTAMIENTO — STRATEGY
 * ============================================================
 * Cada estrategia decide si un tren coincide con la búsqueda.
 * El contexto (Filtro) puede cambiar de estrategia en tiempo de
 * ejecución sin modificar el código que lo usa.
 * Todas comparan textos normalizados: sin mayúsculas, tildes
 * ni espacios sobrantes.
 */
const EstrategiasFiltro = Object.freeze({
  nombre: {
    etiqueta: 'nombre',
    coincide: (tren, consulta) => Utils.normalizar(tren.nombre).includes(consulta),
  },
  tipo: {
    etiqueta: 'tipo',
    coincide: (tren, consulta) => Utils.normalizar(tren.tipo).includes(consulta),
  },
  todos: {
    etiqueta: 'nombre o tipo',
    coincide: (tren, consulta) =>
      EstrategiasFiltro.nombre.coincide(tren, consulta) ||
      EstrategiasFiltro.tipo.coincide(tren, consulta),
  },
});

/** Contexto del patrón Strategy. */
class Filtro {
  #estrategia;

  constructor(estrategia = EstrategiasFiltro.todos) {
    this.#estrategia = estrategia;
  }

  setEstrategia(clave) {
    this.#estrategia = EstrategiasFiltro[clave] ?? EstrategiasFiltro.todos;
  }

  get etiqueta() {
    return this.#estrategia.etiqueta;
  }

  /**
   * Aplica la estrategia activa. Una consulta vacía devuelve la lista completa.
   * @param {Tren[]} trenes
   * @param {string} texto
   */
  aplicar(trenes, texto) {
    const consulta = Utils.normalizar(texto);
    if (!consulta) return trenes;
    return trenes.filter((tren) => this.#estrategia.coincide(tren, consulta));
  }
}
