// Patrón Command: guarda cada acción de añadir tren para poder deshacerla luego
export class ComandoRegistrarTren {
  constructor(store, tren) {
    this.store = store;
    this.tren = tren;
  }

  ejecutar() {
    this.store.anadirTren(this.tren);
  }

  deshacer() {
    this.store.eliminarUltimo();
  }
}

export class GestorComandos {
  constructor() {
    this.historial = [];
  }

  ejecutarComando(comando) {
    comando.ejecutar();
    this.historial.push(comando);
  }

  deshacerUltimo() {
    if (this.historial.length === 0) {
      return false;
    }
    const ultimoComando = this.historial.pop();
    ultimoComando.deshacer();
    return true;
  }

  limpiarHistorial() {
    this.historial = [];
  }
}
