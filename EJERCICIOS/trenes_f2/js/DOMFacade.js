import { formatearDatoExtra } from "./utils.js";
import { calcularEstadisticas } from "./estadisticas.js";
import { EstrategiaTiempoViaje } from "./estrategias.js";

// Patrón Facade: junta todo lo que toca el HTML en un solo sitio
export class DOMFacade {
  constructor() {
    this.listaHTML = document.getElementById("lista-trenes");
    this.mensajeHTML = document.getElementById("mensaje");
    this.labelExtra = document.getElementById("label-extra");
    this.inputExtra = document.getElementById("dato-extra");
    this.statsHTML = document.getElementById("texto-estadisticas");
    this.estrategiaTiempo = new EstrategiaTiempoViaje();
  }

  actualizarCampoExtra(tipo) {
    if (tipo === "alta_velocidad") {
      this.labelExtra.textContent = "Número de vagones *";
      this.inputExtra.placeholder = "Ej: 12";
    } else if (tipo === "cercanias") {
      this.labelExtra.textContent = "Número de paradas *";
      this.inputExtra.placeholder = "Ej: 15";
    } else {
      this.labelExtra.textContent = "Carga máxima (toneladas) *";
      this.inputExtra.placeholder = "Ej: 800";
    }
  }

  mostrarMensaje(texto, esError) {
    this.mensajeHTML.textContent = texto;
    if (esError) {
      this.mensajeHTML.className = "error";
    } else {
      this.mensajeHTML.className = "ok";
    }
  }

  renderizar(trenes) {
    // Actualizamos el texto de estadísticas
    this.statsHTML.textContent = calcularEstadisticas(trenes);

    // Borramos los elementos anteriores de la lista sin usar innerHTML
    while (this.listaHTML.firstChild) {
      this.listaHTML.removeChild(this.listaHTML.firstChild);
    }

    if (trenes.length === 0) {
      const li = document.createElement("li");
      li.textContent = "No hay trenes registrados.";
      this.listaHTML.appendChild(li);
      return;
    }

    // Recorremos los trenes y creamos sus etiquetas HTML
    for (let i = 0; i < trenes.length; i++) {
      const t = trenes[i];
      const li = document.createElement("li");
      li.className = "item-tren";

      const p1 = document.createElement("p");
      p1.textContent = "[" + t.categoria + "] " + t.nombre + " (" + t.origen + " -> " + t.destino + ") | Prioridad: " + t.prioridad;
      li.appendChild(p1);

      const p2 = document.createElement("p");
      const tiempo = this.estrategiaTiempo.calcularTiempo(t);
      p2.textContent = "Velocidad: " + t.velocidadMax + " km/h | " + formatearDatoExtra(t) + " | Tiempo est. (500km): " + tiempo + "h";
      li.appendChild(p2);

      const p3 = document.createElement("p");
      const textoCafeteria = t.cafeteria ? "Sí" : "No";
      const textoObs = t.observaciones !== "" ? t.observaciones : "Ninguna";
      p3.textContent = "Cafetería: " + textoCafeteria + " | Observaciones: " + textoObs;
      li.appendChild(p3);

      this.listaHTML.appendChild(li);
    }
  }
}
