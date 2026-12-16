import {
  CODIGOS,
  TECLA_ENVIAR,
  VIDAS_INICIALES,
  LIMITE_FONDO,
  ANCHO_MAX_SPAWN,
  TIEMPO_SPAWN_INICIAL,
  TIEMPO_CAIDA,
  TIEMPO_ACELERACION
} from "./constants.js";

// --- SELECCIÓN DE VISTAS ---
const secAuth = document.getElementById("vistaAuth");
const secInicio = document.getElementById("vistaInicio");
const secJuego = document.getElementById("vistaJuego");
const secFin = document.getElementById("vistaFin");

// --- ELEMENTOS DE VISTA 1 (AUTH) ---
const tituloAuth = document.getElementById("tituloAuth");
const formAuth = document.getElementById("formAuth");
const inputAgente = document.getElementById("inputAgente");
const inputClave = document.getElementById("inputClave");
const btnAuth = document.getElementById("btnAuth");

// --- ELEMENTOS DE VISTA 2 (INICIO) ---
const saludoAgente = document.getElementById("saludoAgente");
const txtBest = document.getElementById("txtBest");
const txtLast = document.getElementById("txtLast");
const selectDificultad = document.getElementById("selectDificultad");
const btnIniciar = document.getElementById("btnIniciar");

// --- ELEMENTOS DE VISTA 3 (JUEGO) ---
const hudPuntos = document.getElementById("hudPuntos");
const hudVidas = document.getElementById("hudVidas");
const hudVel = document.getElementById("hudVel");
const radar = document.getElementById("radar");
const inputCodigo = document.getElementById("inputCodigo");

// --- ELEMENTOS DE VISTA 4 (FIN) ---
const finalPuntos = document.getElementById("finalPuntos");
const finalRecord = document.getElementById("finalRecord");
const msgRecord = document.getElementById("msgRecord");
const btnReintentar = document.getElementById("btnReintentar");

// --- VARIABLES DE ESTADO DE PARTIDA ---
let puntos = 0;
let vidas = VIDAS_INICIALES;
let velocidadSpawn = TIEMPO_SPAWN_INICIAL;
let pasoCaida = 15;

let idSpawn = null;
let idCaida = null;
let idAcelerar = null;

// --- CONFIGURACIÓN INICIAL Y EVENTOS ---
if (localStorage.getItem("agente") !== null) {
  tituloAuth.textContent = "Iniciar Sesión";
  btnAuth.textContent = "Entrar";
}

formAuth.addEventListener("submit", gestionarAuth);
btnIniciar.addEventListener("click", prepararPartida);
radar.addEventListener("click", marcarCritico);
inputCodigo.addEventListener("keydown", comprobarCodigo);
btnReintentar.addEventListener("click", reintentarPartida);

// --- 1. AUTENTICACIÓN (REGISTRO / LOGIN) ---
function gestionarAuth(event) {
  event.preventDefault();

  inputAgente.setCustomValidity("");
  inputClave.setCustomValidity("");

  if (!formAuth.checkValidity()) {
    formAuth.reportValidity();
    return;
  }

  const agenteEscrito = inputAgente.value.trim();
  const claveEscrita = inputClave.value;
  const agenteGuardado = localStorage.getItem("agente");
  const claveGuardada = localStorage.getItem("clave");

  if (agenteGuardado === null) {
    // MODO REGISTRO
    const regexNumero = /[0-9]/;
    if (!regexNumero.test(claveEscrita)) {
      inputClave.setCustomValidity("La clave debe contener al menos un número");
      formAuth.reportValidity();
      return;
    }

    localStorage.setItem("agente", agenteEscrito);
    localStorage.setItem("clave", claveEscrita);
    mostrarVistaInicio(agenteEscrito);
  } else {
    // MODO LOGIN
    if (agenteEscrito !== agenteGuardado) {
      inputAgente.setCustomValidity("Nombre de agente incorrecto");
      formAuth.reportValidity();
      return;
    }

    if (claveEscrita !== claveGuardada) {
      inputClave.setCustomValidity("Clave incorrecta");
      formAuth.reportValidity();
      return;
    }

    mostrarVistaInicio(agenteGuardado);
  }
}

// --- 2. PANTALLA DE INICIO ---
function mostrarVistaInicio(nombreAgente) {
  secAuth.classList.add("oculto");
  secInicio.classList.remove("oculto");

  saludoAgente.textContent = nombreAgente;

  const bestGuardado = localStorage.getItem("bestScore");
  const lastGuardado = localStorage.getItem("lastScore");

  txtBest.textContent = bestGuardado !== null ? Number.parseInt(bestGuardado) : 0;
  txtLast.textContent = lastGuardado !== null ? Number.parseInt(lastGuardado) : 0;
}

function prepararPartida() {
  const dificultad = selectDificultad.value;
  pasoCaida = dificultad === "experto" ? 25 : 15;

  secInicio.classList.add("oculto");
  secJuego.classList.remove("oculto");

  iniciarMotorJuego();
}

// --- 3. MOTOR DE JUEGO ---
function iniciarMotorJuego() {
  detenerIntervalos();

  puntos = 0;
  vidas = VIDAS_INICIALES;
  velocidadSpawn = TIEMPO_SPAWN_INICIAL;

  hudPuntos.textContent = puntos;
  hudVidas.textContent = vidas;
  hudVel.textContent = velocidadSpawn;

  radar.innerHTML = "";
  inputCodigo.value = "";
  inputCodigo.focus();

  idSpawn = setInterval(crearPaquete, velocidadSpawn);
  idCaida = setInterval(moverPaquetes, TIEMPO_CAIDA);
  idAcelerar = setInterval(acelerarAparicion, TIEMPO_ACELERACION);
}

function crearPaquete() {
  const pos = Math.floor(Math.random() * CODIGOS.length);
  const div = document.createElement("div");

  div.textContent = CODIGOS[pos];
  div.className = "paquete";
  div.esCritico = false;
  div.style.top = "0px";
  div.style.left = Math.round(Math.random() * ANCHO_MAX_SPAWN) + "px";

  radar.appendChild(div);
}

function marcarCritico(event) {
  if (event.target.classList.contains("paquete")) {
    event.target.esCritico = true;
    event.target.classList.add("critico");
    inputCodigo.focus();
  }
}

function moverPaquetes() {
  const activos = radar.getElementsByClassName("paquete");

  for (let i = activos.length - 1; i >= 0; i--) {
    const paquete = activos[i];
    const topActual = Number.parseInt(paquete.style.top);
    const nuevoTop = topActual + pasoCaida;
    paquete.style.top = nuevoTop + "px";

    if (nuevoTop >= LIMITE_FONDO) {
      paquete.remove();
      vidas--;
      hudVidas.textContent = vidas;

      if (vidas <= 0) {
        finalizarPartida();
        return;
      }
    }
  }
}

function acelerarAparicion() {
  if (velocidadSpawn > 500) {
    velocidadSpawn = velocidadSpawn - 250;
    hudVel.textContent = velocidadSpawn;

    clearInterval(idSpawn);
    idSpawn = setInterval(crearPaquete, velocidadSpawn);
  }
}

function comprobarCodigo(event) {
  if (event.key !== TECLA_ENVIAR) {
    return;
  }

  const textoEscrito = inputCodigo.value.trim().toLowerCase();
  const activos = radar.getElementsByClassName("paquete");

  for (let i = 0; i < activos.length; i++) {
    if (activos[i].textContent.toLowerCase() === textoEscrito) {
      puntos += activos[i].esCritico ? 2 : 1;
      hudPuntos.textContent = puntos;
      activos[i].remove();
      break;
    }
  }

  inputCodigo.value = "";
}

// --- 4. FIN DE PARTIDA Y REINICIO ---
function detenerIntervalos() {
  clearInterval(idSpawn);
  clearInterval(idCaida);
  clearInterval(idAcelerar);
  idSpawn = null;
  idCaida = null;
  idAcelerar = null;
}

function finalizarPartida() {
  detenerIntervalos();
  radar.innerHTML = "";

  const bestGuardado = localStorage.getItem("bestScore");
  const recordAnterior = bestGuardado !== null ? Number.parseInt(bestGuardado) : 0;
  const esNuevoRecord = puntos > recordAnterior;
  const nuevoRecord = esNuevoRecord ? puntos : recordAnterior;

  localStorage.setItem("lastScore", puntos);
  localStorage.setItem("bestScore", nuevoRecord);

  finalPuntos.textContent = puntos;
  finalRecord.textContent = nuevoRecord;
  msgRecord.textContent = esNuevoRecord ? "¡Nuevo récord!" : "";

  secJuego.classList.add("oculto");
  secFin.classList.remove("oculto");
}

function reintentarPartida() {
  secFin.classList.add("oculto");
  secJuego.classList.remove("oculto");
  iniciarMotorJuego();
}