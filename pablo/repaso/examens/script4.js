export const CLAVE_ALMACENAMIENTO = "dwec_patrulla_orbital";

export const URL_NAVE_NORMAL =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 50'><polygon points='6,10 46,25 6,40 16,25' fill='%2338bdf8'/></svg>";
export const URL_NAVE_TURBO =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 50'><polygon points='6,10 46,25 6,40 16,25' fill='%23f97316'/></svg>";

// Estado persistente
let datosGuardados = {
  mejorPuntuacion: 0,
  historial: [],
};

// Estado de partida
let jugando = false;
let indicativoActual = "";
let claseActual = "caza";
let pasoBase = 15;
let turboActivo = false;
let puntos = 0;
let vidas = 3;
let posX = 30;
let posY = 160;

let idSpawnDrones = null;
let idBucleJuego = null;

// -----------------------------------------------------------------------------
// 1. LÓGICA OBLIGATORIA (SIN ACCESO A DOM NI localStorage)
// -----------------------------------------------------------------------------

export function validarConfiguracion(indicativo, claseNave) {
  // Validación pura: recibe strings y devuelve un objeto sin tocar el formulario HTML
  const regEx = /^[A-Z]{2}-[0-9]{3}$/;

  if (!indicativo || !regEx.test(indicativo.trim())) {
    return { valido: false, mensaje: "Indicativo inválido (ej. NX-402)" };
  }

  if (claseNave !== "caza" && claseNave !== "interceptor") {
    return { valido: false, mensaje: "Clase de nave no válida" };
  }

  return { valido: true, mensaje: "Configuración válida" };
}

export function calcularMovimiento(x, y, dx, dy, maxX, maxY) {
  x += dx;
  y += dy;
  if (x < 0) x = 0;
  if (x > maxX) x = maxX;
  if (y < 0) y = 0;
  if (y > maxY) y = maxY;
  return { x, y };
}

export function calcularReboteVertical(y, vy, maxY) {
  y += vy;
  if (y <= 0) {
    vy = Math.abs(vy);
    y = 0;
  }
  if (y >= maxY) {
    vy = -Math.abs(vy);
    y = maxY;
  }
  return { y, vy }; // Corregido: devolvemos 'y' (antes ponía 'x')
}

export function hayColision(rectA, rectB) {
  // Los parámetros son objetos planos { left, top, width, height }, sin 'offset'
  return (
    rectA.left < rectB.left + rectB.width &&
    rectA.left + rectA.width > rectB.left &&
    rectA.top < rectB.top + rectB.height &&
    rectA.top + rectA.height > rectB.top
  );
}

export function registrarResultado(historialActual, nuevaPartida) {
  const copia = structuredClone(historialActual);
  copia.push(structuredClone(nuevaPartida));

  copia.sort(function (a, b) {
    return b.puntos - a.puntos;
  });

  return copia.slice(0, 5);
}

// -----------------------------------------------------------------------------
// 2. INTERFAZ, EVENTOS Y PERSISTENCIA
// -----------------------------------------------------------------------------

const panelConfig = document.getElementById("panel-config");
const panelJuego = document.getElementById("panel-juego");
const formMision = document.getElementById("form-mision");
const inputIndicativo = document.getElementById("input-indicativo");
const selectClase = document.getElementById("select-clase");

const hudPiloto = document.getElementById("hud-piloto");
const hudPuntos = document.getElementById("hud-puntos");
const hudVidas = document.getElementById("hud-vidas");
const hudRecord = document.getElementById("hud-record");
const tablaRecord = document.getElementById("tabla-record");

const arena = document.getElementById("arena");
const nave = document.getElementById("nave");
const historialTbody = document.getElementById("historial-tbody");
const btnReset = document.getElementById("btn-reset");

function guardarDatos() {
  localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(datosGuardados));
}

function recuperarDatos() {
  const guardado = localStorage.getItem(CLAVE_ALMACENAMIENTO);
  if (guardado !== null) {
    datosGuardados = JSON.parse(guardado);
  } else {
    datosGuardados = { mejorPuntuacion: 0, historial: [] };
  }
}

function renderizarEstadisticas() {
  hudRecord.textContent = datosGuardados.mejorPuntuacion;
  tablaRecord.textContent = datosGuardados.mejorPuntuacion;
  historialTbody.innerHTML = "";

  if (datosGuardados.historial.length === 0) {
    historialTbody.innerHTML =
      '<tr><td colspan="4">Sin registros guardados</td></tr>';
    return;
  }

  for (let i = 0; i < datosGuardados.historial.length; i++) {
    const item = datosGuardados.historial[i];
    const fila = document.createElement("tr");
    const valores = ["#" + (i + 1), item.indicativo, item.clase, item.puntos];

    for (let j = 0; j < valores.length; j++) {
      const td = document.createElement("td");
      td.textContent = valores[j];
      fila.appendChild(td);
    }
    historialTbody.appendChild(fila);
  }
}

function iniciarMision(event) {
  // Aquí sí van preventDefault(), setCustomValidity() y el cambio de paneles
  event.preventDefault();
  inputIndicativo.setCustomValidity("");

  const indicativo = inputIndicativo.value;
  const clase = selectClase.value;
  const validacion = validarConfiguracion(indicativo, clase);

  if (!validacion.valido) {
    inputIndicativo.setCustomValidity(validacion.mensaje);
    formMision.reportValidity();
    return;
  }

  indicativoActual = indicativo.trim();
  claseActual = clase;
  pasoBase = claseActual === "interceptor" ? 22 : 15;

  panelConfig.classList.add("oculto");
  panelJuego.classList.remove("oculto");
  arrancarPartida();
}

function arrancarPartida() {
  detenerTemporizadores();
  puntos = 0;
  vidas = 3;
  turboActivo = false;
  jugando = true;

  hudPiloto.textContent = indicativoActual;
  hudPuntos.textContent = puntos;
  hudVidas.textContent = vidas;
  hudRecord.textContent = datosGuardados.mejorPuntuacion;

  const elementosPrevios = arena.querySelectorAll(".laser, .dron, .escudo");
  for (let i = 0; i < elementosPrevios.length; i++) {
    elementosPrevios[i].remove();
  }

  posX = 30;
  posY = Math.floor((arena.clientHeight - nave.offsetHeight) / 2);
  nave.src = URL_NAVE_NORMAL;
  nave.classList.remove("mirar-izq");
  nave.style.left = posX + "px";
  nave.style.top = posY + "px";

  idSpawnDrones = setInterval(crearDron, 1600);
  idBucleJuego = setInterval(actualizarJuego, 30);
}

function gestionarTeclaPulsada(event) {
  if (!jugando) {
    return;
  }

  // Activar turbo al mantener Shift
  if (event.key === "Shift") {
    turboActivo = true;
    nave.src = URL_NAVE_TURBO;
    return;
  }

  // Disparo con barra espaciadora
  if (event.key === " ") {
    event.preventDefault();
    dispararLaser();
    return;
  }

  // Movimiento con Flechas o WASD
  const tecla = event.key.toLowerCase();
  const paso = turboActivo ? Math.round(pasoBase * 1.6) : pasoBase;
  let dx = 0;
  let dy = 0;

  if (event.key === "ArrowRight" || tecla === "d") {
    dx = paso;
    nave.classList.remove("mirar-izq");
  } else if (event.key === "ArrowLeft" || tecla === "a") {
    dx = -paso;
    nave.classList.add("mirar-izq");
  } else if (event.key === "ArrowDown" || tecla === "s") {
    dy = paso;
  } else if (event.key === "ArrowUp" || tecla === "w") {
    dy = -paso;
  } else {
    return; // No bloqueamos otras teclas (F5, F12, etc.)
  }

  event.preventDefault();
  const maxX = arena.clientWidth - nave.offsetWidth;
  const maxY = arena.clientHeight - nave.offsetHeight;

  const nuevaPos = calcularMovimiento(posX, posY, dx, dy, maxX, maxY);
  posX = nuevaPos.x;
  posY = nuevaPos.y;

  nave.style.left = posX + "px";
  nave.style.top = posY + "px";
}

function gestionarTeclaSoltada(event) {
  if (event.key === "Shift") {
    turboActivo = false;
    nave.src = URL_NAVE_NORMAL;
  }
}

function dispararLaser() {
  const laser = document.createElement("div");
  laser.className = "laser";
  arena.appendChild(laser);

  // Sale justo delante de la nave y centrado en su mitad vertical
  laser.style.left = posX + nave.offsetWidth + "px";
  laser.style.top = posY + Math.round(nave.offsetHeight / 2 - 3) + "px";
}

function colocarEscudo(event) {
  if (!jugando) {
    return;
  }

  // Solo puede existir 1 escudo activo a la vez
  const escudoPrevio = arena.querySelector(".escudo");
  if (escudoPrevio) {
    escudoPrevio.remove();
  }

  const rectArena = arena.getBoundingClientRect();
  const escudo = document.createElement("div");
  escudo.className = "escudo";
  arena.appendChild(escudo);

  // Coordenadas del clic relativas a #arena centrando el escudo en el puntero
  const xCentrada = event.clientX - rectArena.left - escudo.offsetWidth / 2;
  const yCentrada = event.clientY - rectArena.top - escudo.offsetHeight / 2;
  const maxX = arena.clientWidth - escudo.offsetWidth;
  const maxY = arena.clientHeight - escudo.offsetHeight;

  const posEscudo = calcularMovimiento(xCentrada, yCentrada, 0, 0, maxX, maxY);
  escudo.style.left = Math.round(posEscudo.x) + "px";
  escudo.style.top = Math.round(posEscudo.y) + "px";
}

function crearDron() {
  const dron = document.createElement("div");
  dron.className = "dron";
  dron.textContent = "🛸";
  arena.appendChild(dron);

  const maxX = arena.clientWidth - dron.offsetWidth;
  const maxY = arena.clientHeight - dron.offsetHeight;

  dron.style.left = maxX + "px";
  dron.style.top = Math.round(Math.random() * maxY) + "px";
  dron.dataset.vy = Math.random() < 0.5 ? 4 : -4;
}

// Función auxiliar para traducir un elemento DOM al formato { left, top, width, height } de hayColision
function obtenerCaja(elemento) {
  return {
    left: elemento.offsetLeft,
    top: elemento.offsetTop,
    width: elemento.offsetWidth,
    height: elemento.offsetHeight,
  };
}

function actualizarJuego() {
  // 1. Mover proyectiles láser hacia la derecha y comprobar impactos con drones
  const laseres = arena.querySelectorAll(".laser");
  for (let i = 0; i < laseres.length; i++) {
    const laser = laseres[i];
    const nuevoLeft = laser.offsetLeft + 12;
    laser.style.left = nuevoLeft + "px";

    if (nuevoLeft >= arena.clientWidth) {
      laser.remove();
      continue;
    }

    const cajaLaser = obtenerCaja(laser);
    const dronesActuales = arena.querySelectorAll(".dron");
    for (let j = 0; j < dronesActuales.length; j++) {
      const dron = dronesActuales[j];
      if (hayColision(cajaLaser, obtenerCaja(dron))) {
        laser.remove();
        dron.remove();
        puntos += 15;
        hudPuntos.textContent = puntos;
        break;
      }
    }
  }

  // 2. Mover drones hacia la izquierda con rebote vertical y comprobar colisiones
  const drones = arena.querySelectorAll(".dron");
  const escudoActivo = arena.querySelector(".escudo");
  const cajaNave = obtenerCaja(nave);

  for (let i = 0; i < drones.length; i++) {
    const dron = drones[i];
    const nuevoLeft = dron.offsetLeft - 3.5;
    dron.style.left = nuevoLeft + "px";

    const maxY = arena.clientHeight - dron.offsetHeight;
    const rebote = calcularReboteVertical(
      dron.offsetTop,
      Number(dron.dataset.vy),
      maxY
    );
    dron.style.top = rebote.y + "px";
    dron.dataset.vy = rebote.vy;

    const cajaDron = obtenerCaja(dron);

    // Choque con escudo: se destruyen ambos sin perder vidas
    if (escudoActivo && hayColision(cajaDron, obtenerCaja(escudoActivo))) {
      dron.remove();
      escudoActivo.remove();
      continue;
    }

    // Choque con la nave o brecha en el borde izquierdo: resta 1 vida
    if (hayColision(cajaDron, cajaNave) || nuevoLeft <= 0) {
      dron.remove();
      vidas--;
      hudVidas.textContent = vidas;

      if (vidas <= 0) {
        finalizarMision();
        return;
      }
    }
  }
}

function detenerTemporizadores() {
  clearInterval(idSpawnDrones);
  clearInterval(idBucleJuego);
  idSpawnDrones = null;
  idBucleJuego = null;
}

function finalizarMision() {
  jugando = false;
  detenerTemporizadores();

  const nuevaPartida = {
    indicativo: indicativoActual,
    clase: claseActual,
    puntos: puntos,
  };

  datosGuardados.historial = registrarResultado(
    datosGuardados.historial,
    nuevaPartida
  );
  if (puntos > datosGuardados.mejorPuntuacion) {
    datosGuardados.mejorPuntuacion = puntos;
  }

  guardarDatos();
  renderizarEstadisticas();

  panelJuego.classList.add("oculto");
  panelConfig.classList.remove("oculto");
}

function restablecerDatos() {
  localStorage.removeItem(CLAVE_ALMACENAMIENTO);
  datosGuardados = { mejorPuntuacion: 0, historial: [] };
  renderizarEstadisticas();
}

function iniciarAplicacion() {
  recuperarDatos();
  renderizarEstadisticas();

  formMision.addEventListener("submit", iniciarMision);
  document.addEventListener("keydown", gestionarTeclaPulsada);
  document.addEventListener("keyup", gestionarTeclaSoltada);
  arena.addEventListener("click", colocarEscudo);
  btnReset.addEventListener("click", restablecerDatos);
}

document.addEventListener("DOMContentLoaded", iniciarAplicacion);