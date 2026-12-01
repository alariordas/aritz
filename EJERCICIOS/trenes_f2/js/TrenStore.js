// Patrón Singleton + Observer: guarda una única lista de trenes y avisa si cambia
export class TrenStore {
  constructor() {
    if (TrenStore.instancia) {
      return TrenStore.instancia;
    }
    this.trenes = [];
    this.observadores = [];
    TrenStore.instancia = this;
  }

  static getInstance() {
    if (!TrenStore.instancia) {
      TrenStore.instancia = new TrenStore();
    }
    return TrenStore.instancia;
  }

  suscribir(funcion) {
    this.observadores.push(funcion);
  }

  notificar() {
    for (let i = 0; i < this.observadores.length; i++) {
      this.observadores[i](this.trenes);
    }
  }

  anadirTren(tren) {
    this.trenes.push(tren);
    this.notificar();
  }

  eliminarUltimo() {
    this.trenes.pop();
    this.notificar();
  }

  vaciar() {
    this.trenes = [];
    this.notificar();
  }

  obtenerTrenes() {
    return this.trenes;
  }
}
