export const CLAVE_TABLERO = "dwec_tablero_2d";

let tablero = [];
let posRobot = { fila: 0, col: 0 };
let puntos = 0;
let mutacionesDOM = 0;
let tecladoController = null;

// -----------------------------------------------------------------------------
// 1. LÓGICA OBLIGATORIA (SIN ACCESO A DOM NI localStorage)
// -----------------------------------------------------------------------------

export function crearTablero(filas, columnas, estadoInicial) {
  if (filas <= 0 || columnas <= 0) {
    return [];
  }

  // filas y columnas son números enteros, por eso el límite del for es f < filas (no filas.length)
  const matriz = [];
  for (let f = 0; f < filas; f++) {
    const filaNueva = [];
    for (let c = 0; c < columnas; c++) {
      filaNueva.push({ tipo: estadoInicial, energia: 0 });
    }
    matriz.push(filaNueva);
  }
  return matriz;
}

export function colocarElementoEnTablero(tableroRecibido, fila, col, nuevoTipo, energia) {
  // Comprobamos que las coordenadas existan dentro de la matriz (índices de 0 a length - 1)
  if (
    fila < 0 ||
    fila >= tableroRecibido.length ||
    col < 0 ||
    col >= tableroRecibido[fila].length
  ) {
    return { ok: false, mensaje: "Coordenadas fuera de rango", tablero: null };
  }

  // Clonamos la matriz entera para no mutar el parámetro original
  const copiaTablero = structuredClone(tableroRecibido);
  copiaTablero[fila][col] = { tipo: nuevoTipo, energia: energia };

  return { ok: true, mensaje: "Celda actualizada", tablero: copiaTablero };
}

export function moverRobotEnMatriz(tableroRecibido, posActual, direccion) {
  // posActual es un objeto { fila, col }, no un array
  let nuevaFila = posActual.fila;
  let nuevaCol = posActual.col;

  // En una matriz 2D, la fila 0 está arriba: subir resta fila y bajar suma fila
  if (direccion === "ARRIBA") nuevaFila--;
  else if (direccion === "ABAJO") nuevaFila++;
  else if (direccion === "DERECHA") nuevaCol++;
  else if (direccion === "IZQUIERDA") nuevaCol--;

  // Validación de límites (el índice length ya está fuera de rango, por eso >=)
  if (
    nuevaFila < 0 ||
    nuevaFila >= tableroRecibido.length ||
    nuevaCol < 0 ||
    nuevaCol >= tableroRecibido[nuevaFila].length
  ) {
    return {
      ok: false,
      mensaje: "Límite del tablero",
      pos: { ...posActual },
      tablero: null,
      puntosGanados: 0,
    };
  }

  // Validación de obstáculo
  if (tableroRecibido[nuevaFila][nuevaCol].tipo === "MURO") {
    return {
      ok: false,
      mensaje: "Camino bloqueado por muro",
      pos: { ...posActual },
      tablero: null,
      puntosGanados: 0,
    };
  }

  // Clonamos antes de modificar celdas para respetar la inmutabilidad
  const copiaTablero = structuredClone(tableroRecibido);
  const puntosGanados = copiaTablero[nuevaFila][nuevaCol].energia;

  copiaTablero[posActual.fila][posActual.col] = { tipo: "LIBRE", energia: 0 };
  copiaTablero[nuevaFila][nuevaCol] = { tipo: "ROBOT", energia: 0 };

  return {
    ok: true,
    mensaje: "Movimiento completado",
    pos: { fila: nuevaFila, col: nuevaCol },
    tablero: copiaTablero,
    puntosGanados: puntosGanados,
  };
}

export function calcularEstadisticasMatriz(tableroRecibido) {
  // Siempre inicializar los contadores numéricos a 0 para evitar NaN
  let libres = 0;
  let muros = 0;
  let cargas = 0;
  let energiaTotal = 0;

  for (let f = 0; f < tableroRecibido.length; f++) {
    for (let c = 0; c < tableroRecibido[f].length; c++) {
      const celda = tableroRecibido[f][c];
      if (celda.tipo === "LIBRE") libres++;
      else if (celda.tipo === "MURO") muros++;
      else if (celda.tipo === "CARGA") cargas++;

      energiaTotal += celda.energia; // += acumula (con =+ solo sobrescribía el último valor)
    }
  }

  return {
    libres: libres,
    muros: muros,
    cargas: cargas,
    energiaTotal: energiaTotal,
  };
}

// -----------------------------------------------------------------------------
// 2. INTERFAZ, EVENTOS AVANZADOS Y PERSISTENCIA
// -----------------------------------------------------------------------------

const tableroGrid = document.getElementById("tablero-grid");
const hudPuntos = document.getElementById("hud-puntos");
const hudMensaje = document.getElementById("hud-mensaje");
const contadorMutaciones = document.getElementById("contador-mutaciones");
const chkEdicion = document.getElementById("chk-edicion");
const selectElemento = document.getElementById("select-elemento");
const btnBloquearTeclado = document.getElementById("btn-bloquear-teclado");
const btnReset = document.getElementById("btn-reset");

function crearEstadoPorDefecto() {
  let t = crearTablero(5, 6, "LIBRE");
  t = colocarElementoEnTablero(t, 0, 0, "ROBOT", 0).tablero;
  t = colocarElementoEnTablero(t, 1, 2, "MURO", 0).tablero;
  t = colocarElementoEnTablero(t, 3, 4, "MURO", 0).tablero;
  t = colocarElementoEnTablero(t, 0, 4, "CARGA", 25).tablero;
  t = colocarElementoEnTablero(t, 2, 1, "CARGA", 25).tablero;
  t = colocarElementoEnTablero(t, 4, 5, "CARGA", 25).tablero;
  tablero = t;
  posRobot = { fila: 0, col: 0 };
  puntos = 0;
}

function guardarEstado() {
  localStorage.setItem(CLAVE_TABLERO, JSON.stringify({ tablero, posRobot, puntos }));
}

function recuperarEstado() {
  const guardado = localStorage.getItem(CLAVE_TABLERO);
  if (guardado !== null) {
    // JSON.parse devuelve el objeto completo { tablero, posRobot, puntos }
    const datos = JSON.parse(guardado);
    tablero = datos.tablero;
    posRobot = datos.posRobot;
    puntos = datos.puntos;
  } else {
    crearEstadoPorDefecto();
  }
}

function renderizarTablero() {
  tableroGrid.innerHTML = "";
  for (let f = 0; f < tablero.length; f++) {
    for (let c = 0; c < tablero[f].length; c++) {
      const celdaData = tablero[f][c];
      const div = document.createElement("div");
      div.className = "celda celda--" + celdaData.tipo;
      div.dataset.fila = f;
      div.dataset.col = c;

      if (celdaData.tipo === "ROBOT") div.textContent = "🤖";
      else if (celdaData.tipo === "MURO") div.textContent = "🧱";
      else if (celdaData.tipo === "CARGA") div.textContent = "🔋";

      tableroGrid.appendChild(div);
    }
  }

  hudPuntos.textContent = puntos;
  const stats = calcularEstadisticasMatriz(tablero);
  document.getElementById("stat-libres").textContent = stats.libres;
  document.getElementById("stat-muros").textContent = stats.muros;
  document.getElementById("stat-cargas").textContent = stats.cargas;
  document.getElementById("stat-energia").textContent = stats.energiaTotal;
}

function gestionarClicTablero(event) {
  // Solo actúa si está activada la casilla de modo edición
  if (!chkEdicion.checked) {
    return;
  }

  // Delegación de eventos: localizamos la celda pulsada y leemos sus data-*
  const celda = event.target.closest(".celda");
  if (!celda) {
    return;
  }

  const fila = Number(celda.dataset.fila);
  const col = Number(celda.dataset.col);

  // Evitamos borrar accidentalmente la casilla donde está situado el robot
  if (tablero[fila][col].tipo === "ROBOT") {
    hudMensaje.textContent = "No puedes sobrescribir la posición del robot.";
    return;
  }

  const nuevoTipo = selectElemento.value;
  const energia = nuevoTipo === "CARGA" ? 25 : 0;

  const resultado = colocarElementoEnTablero(tablero, fila, col, nuevoTipo, energia);
  if (resultado.ok) {
    tablero = resultado.tablero;
    guardarEstado();
    renderizarTablero();

    // Disparamos un CustomEvent con los datos de la celda modificada en detail
    const eventoModificado = new CustomEvent("tableroModificado", {
      detail: { fila: fila, col: col },
    });
    document.dispatchEvent(eventoModificado);
  }
}

function gestionarTeclado(event) {
  let direccion = "";
  if (event.key === "ArrowUp") direccion = "ARRIBA";
  else if (event.key === "ArrowDown") direccion = "ABAJO";
  else if (event.key === "ArrowLeft") direccion = "IZQUIERDA";
  else if (event.key === "ArrowRight") direccion = "DERECHA";
  else return; // Ignoramos cualquier otra tecla sin bloquearla

  event.preventDefault(); // Evita que las flechas desplacen el scroll

  const resultado = moverRobotEnMatriz(tablero, posRobot, direccion);
  if (!resultado.ok) {
    hudMensaje.textContent = resultado.mensaje;
    return;
  }

  tablero = resultado.tablero;
  posRobot = resultado.pos;
  puntos += resultado.puntosGanados;

  guardarEstado();
  renderizarTablero();

  if (resultado.puntosGanados > 0) {
    hudMensaje.textContent = "¡Carga recogida! +" + resultado.puntosGanados + " pts";
  } else {
    hudMensaje.textContent = resultado.mensaje;
  }
}

function activarControlTeclado() {
  if (tecladoController) {
    tecladoController.abort();
  }
  // AbortController permite eliminar el listener de teclado limpiamente al pulsar .abort()
  tecladoController = new AbortController();
  document.addEventListener("keydown", gestionarTeclado, {
    signal: tecladoController.signal,
  });
}

function configurarObservadorDOM() {
  // MutationObserver detecta automáticamente cada vez que renderizarTablero() añade o quita nodos
  const observador = new MutationObserver(function () {
    mutacionesDOM++;
    contadorMutaciones.textContent = mutacionesDOM;
  });

  observador.observe(tableroGrid, { childList: true });
}

function iniciarAplicacion() {
  configurarObservadorDOM();
  recuperarEstado();
  renderizarTablero();
  activarControlTeclado();

  tableroGrid.addEventListener("click", gestionarClicTablero);

  btnBloquearTeclado.addEventListener("click", function () {
    if (tecladoController) {
      tecladoController.abort();
      hudMensaje.textContent = "Control por teclado desactivado.";
    }
  });

  btnReset.addEventListener("click", function () {
    localStorage.removeItem(CLAVE_TABLERO);
    crearEstadoPorDefecto();
    renderizarTablero();
    activarControlTeclado();
    hudMensaje.textContent = "Tablero restablecido.";
  });

  document.addEventListener("tableroModificado", function (event) {
    hudMensaje.textContent =
      "Auditoría CustomEvent: celda (" + event.detail.fila + ", " + event.detail.col + ") modificada.";
  });

  // Sincronización automática si otra pestaña modifica la misma clave en localStorage
  window.addEventListener("storage", function (event) {
    if (event.key === CLAVE_TABLERO) {
      recuperarEstado();
      renderizarTablero();
    }
  });
}

document.addEventListener("DOMContentLoaded", iniciarAplicacion);