// Clase padre con los datos que tienen todos los trenes
export class Tren {
  constructor(nombre, velocidadMax, categoria) {
    this.nombre = nombre;
    this.velocidadMax = Number(velocidadMax);
    this.categoria = categoria;
    this.origen = "";
    this.destino = "";
    this.prioridad = "Normal";
    this.cafeteria = false;
    this.observaciones = "";
  }
}

// Clases hijas que heredan de Tren
export class TrenAltaVelocidad extends Tren {
  constructor(nombre, velocidadMax, vagones) {
    super(nombre, velocidadMax, "Alta Velocidad");
    this.vagones = vagones;
  }
}

export class TrenCercanias extends Tren {
  constructor(nombre, velocidadMax, paradas) {
    super(nombre, velocidadMax, "Cercanías");
    this.paradas = paradas;
  }
}

export class TrenMercancias extends Tren {
  constructor(nombre, velocidadMax, cargaToneladas) {
    super(nombre, velocidadMax, "Mercancías");
    this.cargaToneladas = cargaToneladas;
  }
}

// Patrón Factory: crea un tren distinto según el tipo que elija el usuario
export class TrenFactory {
  static crearTren(tipo, nombre, velocidadMax, datoExtra) {
    if (tipo === "alta_velocidad") {
      return new TrenAltaVelocidad(nombre, velocidadMax, datoExtra);
    } else if (tipo === "cercanias") {
      return new TrenCercanias(nombre, velocidadMax, datoExtra);
    } else if (tipo === "mercancias") {
      return new TrenMercancias(nombre, velocidadMax, datoExtra);
    } else {
      return null;
    }
  }
}

// Patrón Builder: sirve para ir añadiendo los datos opcionales poco a poco
export class TrenBuilder {
  constructor(tren) {
    this.tren = tren;
  }

  setTrayecto(origen, destino) {
    this.tren.origen = origen;
    this.tren.destino = destino;
    return this;
  }

  setPrioridad(prioridad) {
    if (prioridad !== "") {
      this.tren.prioridad = prioridad;
    }
    return this;
  }

  setCafeteria(tieneCafeteria) {
    this.tren.cafeteria = tieneCafeteria;
    return this;
  }

  setObservaciones(obs) {
    if (obs !== "") {
      this.tren.observaciones = obs;
    }
    return this;
  }

  build() {
    return this.tren;
  }
}
