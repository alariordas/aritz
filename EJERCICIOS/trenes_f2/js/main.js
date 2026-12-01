import { TrenFactory, TrenBuilder } from "./Tren.js";
import { TrenStore } from "./TrenStore.js";
import { DOMFacade } from "./DOMFacade.js";
import { ComandoRegistrarTren, GestorComandos } from "./comandos.js";
import { validarTexto } from "./utils.js";

const dom = new DOMFacade();
const store = TrenStore.getInstance();
const gestorComandos = new GestorComandos();

const form = document.getElementById("form-tren");
const selectTipo = document.getElementById("tipo-tren");
const btnVaciar = document.getElementById("btn-vaciar");
const btnDeshacer = document.getElementById("btn-deshacer");

// Cuando cambie el Singleton, se vuelve a pintar la lista sola
store.suscribir(function(trenes) {
  dom.renderizar(trenes);
});

// Pintamos la lista al abrir la página
dom.renderizar(store.obtenerTrenes());

// Cambiamos el texto del campo extra cuando se elige otro tipo de tren
selectTipo.addEventListener("change", function() {
  dom.actualizarCampoExtra(selectTipo.value);
});

// Evento al pulsar "Añadir tren"
form.addEventListener("submit", function(e) {
  e.preventDefault();

  const tipo = selectTipo.value;
  const nombre = document.getElementById("nombre-tren").value;
  const velocidad = document.getElementById("velocidad-tren").value;
  const extra = document.getElementById("dato-extra").value;
  const origen = document.getElementById("origen").value;
  const destino = document.getElementById("destino").value;

  // Comprobamos que los campos obligatorios no estén vacíos
  if (!validarTexto(nombre) || velocidad === "" || Number(velocidad) <= 0 || !validarTexto(extra) || !validarTexto(origen) || !validarTexto(destino)) {
    dom.mostrarMensaje("Por favor, rellena todos los campos obligatorios (*).", true);
    return;
  }

  // 1. Creamos el tren base con Factory
  const trenBase = TrenFactory.crearTren(tipo, nombre.trim(), velocidad, extra.trim());

  // 2. Añadimos el resto de opciones con Builder
  const trenCompleto = new TrenBuilder(trenBase)
    .setTrayecto(origen.trim(), destino.trim())
    .setPrioridad(document.getElementById("prioridad").value)
    .setCafeteria(document.getElementById("cafeteria").checked)
    .setObservaciones(document.getElementById("observaciones").value.trim())
    .build();

  // 3. Guardamos el tren usando Command
  const comando = new ComandoRegistrarTren(store, trenCompleto);
  gestorComandos.ejecutarComando(comando);

  dom.mostrarMensaje("Tren añadido correctamente.", false);
  form.reset();
  dom.actualizarCampoExtra(selectTipo.value);
});

// Evento para deshacer el último tren añadido
btnDeshacer.addEventListener("click", function() {
  const sePudoDeshacer = gestorComandos.deshacerUltimo();
  if (sePudoDeshacer) {
    dom.mostrarMensaje("Se ha borrado el último tren añadido.", false);
  } else {
    dom.mostrarMensaje("No hay nada que deshacer.", true);
  }
});

// Evento para vaciar toda la lista
btnVaciar.addEventListener("click", function() {
  store.vaciar();
  gestorComandos.limpiarHistorial();
  dom.mostrarMensaje("Se han borrado todos los trenes.", false);
});
