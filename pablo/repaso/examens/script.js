export const CLAVE_ALMACENAMIENTO = "dwec_rescate_orbital";
export const VIDAS_INICIALES = 3;

// Estado de persistencia
let estadisticas = {
  bestScore: 0,
  lastScore: 0,
  totalPartidas: 0,
};

// Estado de partida en curso
let jugando = false;
let puntos = 0;
let vidas = VIDAS_INICIALES;
let posX = 270;
let posY = 310;
let pasoNave = 20;
let velocidadCaida = 5;
let tiempoSpawn = 1200;

let idSpawn = null;
let idLoop = null;

// -----------------------------------------------------------------------------
// 1. LÓGICA OBLIGATORIA (SIN ACCESO A DOM NI localStorage)
// -----------------------------------------------------------------------------

export function validarPiloto(codigo, dificultad) {
  const regEx = /^[A-Z]{3}-[0-9]{3}$/;
  if (!regEx.test(codigo.trim())) {
    return { valido: false, mensaje: "Código inválido (ej. PLT-101)" };
  }
  if (dificultad !== "normal" && dificultad !== "extremo") {
    return { valido: false, mensaje: "Dificultad no permitida" };
  }
  return { valido: true, mensaje: "Piloto autorizado" };
}

export function calcularNuevaPosicion(x, y, tecla, paso, maxX, maxY) {
  if (tecla === "ArrowRight") {
    x += paso;
  } else if (tecla === "ArrowLeft") {
    x -= paso;
  } else if (tecla === "ArrowDown") {
    y += paso;
  } else if (tecla === "ArrowUp") {
    y -= paso;
  } else {
    return { x: x, y: y };
  }

  if (x < 0) x = 0;
  if (x > maxX) x = maxX;
  if (y < 0) y = 0;
  if (y > maxY) y = maxY;

  return { x: x, y: y };
}

export function detectarColision(cajaA, cajaB) {
  return (
    cajaA.left < cajaB.left + cajaB.width &&
    cajaA.left + cajaA.width > cajaB.left &&
    cajaA.top < cajaB.top + cajaB.height &&
    cajaA.top + cajaA.height > cajaB.top
  );
}

export function calcularCambioPuntos(tipoItem, esDoble) {
  if (tipoItem === "energia") {
    return esDoble ? 20 : 10;
  }
  return 0;
}

// -----------------------------------------------------------------------------
// 2. INTERFAZ, EVENTOS Y PERSISTENCIA
// -----------------------------------------------------------------------------

const panelConfig = document.getElementById("panel-config");
const panelJuego = document.getElementById("panel-juego");
const panelFin = document.getElementById("panel-fin");

const formPiloto = document.getElementById("form-piloto");
const inputCodigo = document.getElementById("codigo-piloto");
const selectDificultad = document.getElementById("select-dificultad");

const hudBest = document.getElementById("hud-best");
const hudLast = document.getElementById("hud-last");
const hudPartidas = document.getElementById("hud-partidas");
const hudPiloto = document.getElementById("hud-piloto");
const hudPuntos = document.getElementById("hud-puntos");
const hudVidas = document.getElementById("hud-vidas");

const espacio = document.getElementById("espacio");
const nave = document.getElementById("nave");

const finPuntos = document.getElementById("fin-puntos");
const finMensaje = document.getElementById("fin-mensaje");
const btnReiniciar = document.getElementById("btn-reiniciar");
const btnBorrarDatos = document.getElementById("btn-borrar-datos");

function guardarDatos() {
  localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(estadisticas));
}

function recuperarDatos() {
  const guardado = localStorage.getItem(CLAVE_ALMACENAMIENTO);
  if (guardado !== null) {
    estadisticas = JSON.parse(guardado);
  } else {
    estadisticas = {
      bestScore: 0,
      lastScore: 0,
      totalPartidas: 0,
    };
  }
}

function actualizarCabeceraStats() {
  hudBest.textContent = estadisticas.bestScore;
  hudLast.textContent = estadisticas.lastScore;
  hudPartidas.textContent = estadisticas.totalPartidas;
}

function iniciarMision(event) {
  event.preventDefault();
  inputCodigo.setCustomValidity("");

  const codigo = inputCodigo.value;
  const dificultad = selectDificultad.value;
  const validacion = validarPiloto(codigo, dificultad);

  if (!validacion.valido) {
    inputCodigo.setCustomValidity(validacion.mensaje);
    formPiloto.reportValidity();
    return;
  }

  if (dificultad === "extremo") {
    pasoNave = 28;
    velocidadCaida = 8;
    tiempoSpawn = 750;
  } else {
    pasoNave = 20;
    velocidadCaida = 5;
    tiempoSpawn = 1200;
  }

  hudPiloto.textContent = codigo.trim();
  panelConfig.classList.add("oculto");
  panelJuego.classList.remove("oculto");

  arrancarPartida();
}

function arrancarPartida() {
  detenerTemporizadores();
  puntos = 0;
  vidas = VIDAS_INICIALES;
  jugando = true;

  hudPuntos.textContent = puntos;
  hudVidas.textContent = vidas;

  const antiguos = espacio.querySelectorAll(".energia, .asteroide");
  for (let i = 0; i < antiguos.length; i++) {
    antiguos[i].remove();
  }

  posX = Math.floor((espacio.clientWidth - nave.offsetWidth) / 2);
  posY = espacio.clientHeight - nave.offsetHeight - 10;
  nave.style.left = posX + "px";
  nave.style.top = posY + "px";
  nave.classList.remove("invertida");

  idSpawn = setInterval(crearObjeto, tiempoSpawn);
  idLoop = setInterval(actualizarTablero, 40);
}

function moverNave(event) {
  if (!jugando) {
    return;
  }

  const teclasFlecha = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"];
  if (!teclasFlecha.includes(event.key)) {
    return;
  }

  event.preventDefault();

  if (event.key === "ArrowLeft") {
    nave.classList.add("invertida");
  } else if (event.key === "ArrowRight") {
    nave.classList.remove("invertida");
  }

  const maxX = espacio.clientWidth - nave.offsetWidth;
  const maxY = espacio.clientHeight - nave.offsetHeight;

  const nuevaPos = calcularNuevaPosicion(posX, posY, event.key, pasoNave, maxX, maxY);
  posX = nuevaPos.x;
  posY = nuevaPos.y;

  nave.style.left = posX + "px";
  nave.style.top = posY + "px";
}

function crearObjeto() {
  const esEnergia = Math.random() < 0.65;
  const div = document.createElement("div");

  if (esEnergia) {
    div.className = "energia";
    div.textContent = "+10";
    div.esDoble = false;
  } else {
    div.className = "asteroide";
    div.textContent = "!";
  }

  div.style.top = "0px";
  espacio.appendChild(div);

  const maxLeft = espacio.clientWidth - div.offsetWidth;
  div.style.left = Math.round(Math.random() * maxLeft) + "px";
}

function gestionarClicEspacio(event) {
  if (event.target.classList.contains("energia")) {
    event.target.esDoble = true;
    event.target.classList.add("doble");
    event.target.textContent = "+20";
  }
}

function actualizarTablero() {
  const items = espacio.querySelectorAll(".energia, .asteroide");
  const cajaNave = {
    left: nave.offsetLeft,
    top: nave.offsetTop,
    width: nave.offsetWidth,
    height: nave.offsetHeight,
  };

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const nuevoTop = item.offsetTop + velocidadCaida;
    item.style.top = nuevoTop + "px";

    const cajaItem = {
      left: item.offsetLeft,
      top: item.offsetTop,
      width: item.offsetWidth,
      height: item.offsetHeight,
    };

    if (detectarColision(cajaNave, cajaItem)) {
      if (item.classList.contains("energia")) {
        puntos += calcularCambioPuntos("energia", item.esDoble);
        hudPuntos.textContent = puntos;
        item.remove();
      } else {
        vidas--;
        hudVidas.textContent = vidas;
        item.remove();

        if (vidas <= 0) {
          finalizarPartida();
          return;
        }
      }
    } else if (nuevoTop + item.offsetHeight >= espacio.clientHeight) {
      item.remove();
    }
  }
}

function detenerTemporizadores() {
  clearInterval(idSpawn);
  clearInterval(idLoop);
  idSpawn = null;
  idLoop = null;
}

function finalizarPartida() {
  jugando = false;
  detenerTemporizadores();

  const esNuevoRecord = puntos > estadisticas.bestScore;
  estadisticas.lastScore = puntos;
  estadisticas.totalPartidas++;
  if (esNuevoRecord) {
    estadisticas.bestScore = puntos;
  }

  guardarDatos();
  actualizarCabeceraStats();

  finPuntos.textContent = puntos;
  finMensaje.textContent = esNuevoRecord ? "¡Nuevo récord galáctico!" : "Buen vuelo, piloto.";

  panelJuego.classList.add("oculto");
  panelFin.classList.remove("oculto");
}

function volverAConfig() {
  panelFin.classList.add("oculto");
  panelConfig.classList.remove("oculto");
}

function borrarEstadisticas() {
  localStorage.removeItem(CLAVE_ALMACENAMIENTO);
  estadisticas = { bestScore: 0, lastScore: 0, totalPartidas: 0 };
  actualizarCabeceraStats();
  finMensaje.textContent = "Récords eliminados.";
}

function iniciarAplicacion() {
  recuperarDatos();
  actualizarCabeceraStats();

  formPiloto.addEventListener("submit", iniciarMision);
  document.addEventListener("keydown", moverNave);
  espacio.addEventListener("click", gestionarClicEspacio);
  btnReiniciar.addEventListener("click", volverAConfig);
  btnBorrarDatos.addEventListener("click", borrarEstadisticas);
}

document.addEventListener("DOMContentLoaded", iniciarAplicacion);