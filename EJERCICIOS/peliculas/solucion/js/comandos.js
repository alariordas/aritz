'use strict';

/**
 * COMMAND
 * Cada acción que cambia datos es un objeto con ejecutar() y deshacer().
 */
class AnadirComando {
  constructor(videoteca, pelicula) { this.v = videoteca; this.pelicula = pelicula; }
  ejecutar() { this.v.insertar(this.pelicula); }
  deshacer() { this.v.quitar(this.pelicula.id); }
  get mensaje() { return `«${this.pelicula.titulo}» añadida.`; }
}

class EditarComando {
  constructor(videoteca, id, cambios) { this.v = videoteca; this.id = id; this.cambios = cambios; }
  ejecutar() { this.anterior = this.v.modificar(this.id, this.cambios); }
  deshacer() { if (this.anterior) this.v.modificar(this.id, { ...this.anterior }); }
  get mensaje() { return `«${this.cambios.titulo ?? this.anterior?.titulo}» actualizada.`; }
}

class AlternarVistaComando {
  constructor(videoteca, id) { this.v = videoteca; this.id = id; }
  ejecutar() {
    const p = this.v.buscar(this.id);
    if (p) this.anterior = this.v.modificar(this.id, { vista: !p.vista });
  }
  deshacer() { if (this.anterior) this.v.modificar(this.id, { vista: this.anterior.vista }); }
  get mensaje() {
    return `«${this.anterior?.titulo}» marcada como ${this.anterior?.vista ? 'pendiente' : 'vista'}.`;
  }
}

class EliminarComando {
  constructor(videoteca, id) { this.v = videoteca; this.id = id; }
  ejecutar() { this.quitada = this.v.quitar(this.id); }
  deshacer() { if (this.quitada) this.v.insertar(this.quitada.pelicula, this.quitada.posicion); }
  get mensaje() { return `«${this.quitada?.pelicula.titulo}» eliminada.`; }
}

class BorrarTodoComando {
  constructor(videoteca) { this.v = videoteca; }
  ejecutar() { this.copia = this.v.todas(); this.v.reemplazar([]); }
  deshacer() { this.v.reemplazar(this.copia); }
  get mensaje() { return `${this.copia.length} películas borradas.`; }
}

class AnadirVariasComando {
  constructor(videoteca, peliculas) { this.v = videoteca; this.nuevas = peliculas; }
  ejecutar() { this.copia = this.v.todas(); this.v.reemplazar([...this.copia, ...this.nuevas]); }
  deshacer() { this.v.reemplazar(this.copia); }
  get mensaje() { return `${this.nuevas.length} películas de ejemplo añadidas.`; }
}

/** Invocador con historial para deshacer. */
class Historial {
  #pila = [];
  #alCambiar;

  constructor(alCambiar = () => {}) { this.#alCambiar = alCambiar; }

  ejecutar(comando) {
    comando.ejecutar();
    this.#pila.push(comando);
    if (this.#pila.length > 50) this.#pila.shift();
    this.#alCambiar(this.puedeDeshacer);
    return comando;
  }

  deshacer() {
    const comando = this.#pila.pop() ?? null;
    comando?.deshacer();
    this.#alCambiar(this.puedeDeshacer);
    return comando;
  }

  get puedeDeshacer() { return this.#pila.length > 0; }
}
