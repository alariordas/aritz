'use strict';

/**
 * ============================================================
 *  PATRÓN DE COMPORTAMIENTO — COMMAND
 * ============================================================
 * Cada acción del usuario que modifica datos se encapsula en un
 * objeto con ejecutar() y deshacer(). El GestorComandos guarda el
 * historial, lo que permite el botón "Deshacer".
 */
class Comando {
  constructor(store) { this.store = store; }
  ejecutar() { throw new Error('ejecutar() no implementado'); }
  deshacer() { throw new Error('deshacer() no implementado'); }
  get descripcion() { return 'Acción'; }
}

class AgregarTrenComando extends Comando {
  constructor(store, tren) { super(store); this.tren = tren; }
  ejecutar() { this.store.agregar(this.tren); }
  deshacer() { this.store.eliminar(this.tren.id); }
  get descripcion() { return `Tren «${this.tren.nombre}» añadido.`; }
}

class EditarTrenComando extends Comando {
  constructor(store, id, cambios) { super(store); this.id = id; this.cambios = cambios; this.anterior = null; }
  ejecutar() { this.anterior = this.store.actualizar(this.id, this.cambios); }
  deshacer() { if (this.anterior) this.store.actualizar(this.id, { ...this.anterior }); }
  get descripcion() { return `Tren «${this.cambios.nombre}» actualizado.`; }
}

class EliminarTrenComando extends Comando {
  constructor(store, id) { super(store); this.id = id; this.eliminado = null; }
  ejecutar() { this.eliminado = this.store.eliminar(this.id); }
  deshacer() { if (this.eliminado) this.store.agregar(this.eliminado.tren, this.eliminado.indice); }
  get descripcion() { return `Tren «${this.eliminado?.tren.nombre ?? ''}» eliminado.`; }
}

class VaciarTodoComando extends Comando {
  constructor(store) { super(store); this.copia = []; }
  ejecutar() { this.copia = this.store.vaciar(); }
  deshacer() { this.store.reemplazar(this.copia); }
  get descripcion() { return `Se han borrado ${this.copia.length} trenes.`; }
}

class CargarEjemploComando extends Comando {
  constructor(store, trenes) { super(store); this.nuevos = trenes; this.copia = []; }
  ejecutar() { this.copia = this.store.obtenerTodos(); this.store.reemplazar([...this.copia, ...this.nuevos]); }
  deshacer() { this.store.reemplazar(this.copia); }
  get descripcion() { return `${this.nuevos.length} trenes de ejemplo añadidos.`; }
}

/** Invocador: ejecuta comandos y mantiene el historial para deshacer. */
class GestorComandos {
  #historial = [];
  #limite;
  #alCambiar;

  constructor({ limite = 30, alCambiar = () => {} } = {}) {
    this.#limite = limite;
    this.#alCambiar = alCambiar;
  }

  ejecutar(comando) {
    comando.ejecutar();
    this.#historial.push(comando);
    if (this.#historial.length > this.#limite) this.#historial.shift();
    this.#alCambiar(this);
    return comando;
  }

  deshacer() {
    const comando = this.#historial.pop();
    if (comando) comando.deshacer();
    this.#alCambiar(this);
    return comando ?? null;
  }

  get puedeDeshacer() {
    return this.#historial.length > 0;
  }
}
