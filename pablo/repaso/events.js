import {
  ID_SUMAR,
  ID_RESTAR,
  ID_ESQUIVO,
  CLASS_DIANA,
  DELAY_ESCAPE,
} from "./constants.js";

const tablero = document.getElementById("tablero");
const btnEsquivo = document.getElementById(ID_ESQUIVO);

// Colocar el botón inicial en una posición aleatoria al cargar
moverPosicionAleatoria(btnEsquivo);

// Un único escuchador global en document para todos los clics
document.addEventListener("click", gestionarClics);

// Escuchador de evasión al pasar el ratón por encima
btnEsquivo.addEventListener("mouseover", escaparBoton);

function gestionarClics(event) {
  if (event.target.id === ID_SUMAR) {
    actualizarMarcador("spPuntos", 1);
  } else if (event.target.id === ID_RESTAR) {
    actualizarMarcador("spPuntos", -1);
  } else if (event.target.classList.contains(CLASS_DIANA)) {
    actualizarMarcador("spPuntos", 5);
    event.target.remove();
    crearDiana();
    crearDiana();
  } else {
    actualizarMarcador("spFallos", 1);
  }
}

function actualizarMarcador(idSpan, cantidad) {
  const span = document.getElementById(idSpan);
  let valorActual = Number.parseInt(span.textContent);
  valorActual += cantidad;
  span.textContent = valorActual;
}

function crearDiana() {
  const nuevaDiana = document.createElement("button");
  nuevaDiana.textContent = "Diana (+5)";
  nuevaDiana.classList.add(CLASS_DIANA);
  moverPosicionAleatoria(nuevaDiana);
  tablero.appendChild(nuevaDiana);
}

function moverPosicionAleatoria(elemento) {
  const posLeft = Math.round(Math.random() * 80);
  const posTop = Math.round(Math.random() * 70) + 15;
  elemento.style.top = posTop + "vh";
  elemento.style.left = posLeft + "vw";
}

function escaparBoton() {
  setTimeout(function () {
    moverPosicionAleatoria(btnEsquivo);
  }, DELAY_ESCAPE);
}