'use strict';

/**
 * STRATEGY
 * Dos familias de estrategias intercambiables:
 *  - Búsqueda: decide si una película coincide con el texto.
 *  - Ordenación: decide en qué orden se muestran.
 */
const EstrategiasBusqueda = Object.freeze({
  titulo: { nombre: 'título', coincide: (p, q) => Utilidades.normalizar(p.titulo).includes(q) },
  genero: { nombre: 'género', coincide: (p, q) => Utilidades.normalizar(p.genero).includes(q) },
  ambos: {
    nombre: 'título o género',
    coincide: (p, q) => EstrategiasBusqueda.titulo.coincide(p, q) || EstrategiasBusqueda.genero.coincide(p, q),
  },
});

const EstrategiasOrden = Object.freeze({
  reciente: (a, b) => b.creada - a.creada,
  titulo: (a, b) => a.titulo.localeCompare(b.titulo, 'es', { sensitivity: 'base' }),
  puntuacion: (a, b) => b.puntuacion - a.puntuacion || a.titulo.localeCompare(b.titulo, 'es'),
  duracion: (a, b) => a.duracion - b.duracion,
});

/** Contexto: combina una estrategia de búsqueda y otra de orden. */
class Buscador {
  #busqueda = EstrategiasBusqueda.ambos;
  #orden = EstrategiasOrden.reciente;

  usarBusqueda(clave) { this.#busqueda = EstrategiasBusqueda[clave] ?? EstrategiasBusqueda.ambos; }
  usarOrden(clave) { this.#orden = EstrategiasOrden[clave] ?? EstrategiasOrden.reciente; }
  get descripcion() { return this.#busqueda.nombre; }

  aplicar(peliculas, texto) {
    const q = Utilidades.normalizar(texto);
    const filtradas = q ? peliculas.filter((p) => this.#busqueda.coincide(p, q)) : [...peliculas];
    return filtradas.sort(this.#orden);
  }
}
