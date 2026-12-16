export const CLAVE_HISTORIAL = "dwec_reciclaje_historial";
export const TIEMPO_JORNADA = 60;

// Estado persistente (se guarda y recupera de localStorage)
let historial = [];

// Estado de la jornada activa
let jugando = false;
let operadorActual = "";
let turnoActual = "";
let puntos = 0;
let aciertos = 0;
let tiempoRestante = TIEMPO_JORNADA;
let velocidadCinta = 3; // Píxeles que avanza cada residuo cada 30 ms
let contadorId = 0;     // Contador para asignar un id único ("residuo-1", "residuo-2"...) para Drag & Drop

// IDs de los temporizadores (fuera de las funciones para poder detenerlos con clearInterval)
let idGenerador = null;
let idCinta = null;
let idReloj = null;

// -----------------------------------------------------------------------------
// 1. LÓGICA OBLIGATORIA (FUNCIONES PURAS: PROHIBIDO TOCAR DOM O localStorage)
// -----------------------------------------------------------------------------

export function validarTurno(operador, turno) {
  // Expresión regular: empieza (^) por "OP-", sigue con exactamente 2 dígitos y termina ($)
  const regEx = /^OP-[0-9]{2}$/;

  // Primero comprobamos que operador no sea null/undefined y que pase la RegExp tras quitar espacios
  if (!operador || !regEx.test(operador.trim())) {
    return { valido: false, campo: "operador", mensaje: "Código inválido (ej. OP-04)" };
  }

  // Si no se marcó ningún radio, FormData.get("turno") devuelve null; por eso comparamos directo sin .trim()
  if (turno !== "manana" && turno !== "tarde" && turno !== "noche") {
    return { valido: false, campo: "turno", mensaje: "Debes seleccionar un turno" };
  }

  return { valido: true, campo: "", mensaje: "Turno autorizado" };
}

export function calcularLimiteHorizontal(posX, maxX) {
  // Evita que la imagen del escáner se salga por la izquierda (0) o por la derecha (maxX)
  if (posX < 0) return 0;
  if (posX > maxX) return maxX;
  return Math.round(posX); // Redondea para evitar decimales sueltos en píxeles
}

export function evaluarClasificacion(tipoItem, tipoContenedor, bloqueado, valorBase) {
  // Orden de prioridad: 1º comprobar si el residuo sigue bloqueado
  if (bloqueado === true) {
    return { ok: false, puntos: 0, mensaje: "Residuo bloqueado: escanéalo con Espacio" };
  }

  // 2º comprobar si el residuo se ha soltado en el contenedor de su mismo tipo
  if (tipoItem === tipoContenedor) {
    return { ok: true, puntos: valorBase, mensaje: "Clasificado correctamente (+" + valorBase + " pts)" };
  }

  // 3º si no coincide el tipo, penaliza con -5 puntos
  return { ok: false, puntos: -5, mensaje: "Contenedor incorrecto (-5 pts)" };
}

export function resumenPorTurno(historialRecibido, turnoBuscado) {
  // .filter() devuelve un array NUEVO sin mutar historialRecibido
  const filtrados = historialRecibido.filter(function (registro) {
    return registro.turno === turnoBuscado;
  });

  // Sumamos los puntos de las partidas que pertenecen a ese turno
  let sumaPuntos = 0;
  for (let i = 0; i < filtrados.length; i++) {
    sumaPuntos += filtrados[i].puntos;
  }

  return {
    partidas: filtrados.length,
    puntosTotales: sumaPuntos,
  };
}

// -----------------------------------------------------------------------------
// 2. INTERFAZ, DRAG & DROP, RATÓN Y PERSISTENCIA
// -----------------------------------------------------------------------------

const panelInicio = document.getElementById("panel-inicio");
const panelPlanta = document.getElementById("panel-planta");
const formTurno = document.getElementById("form-turno");
const inputOperador = document.getElementById("input-operador");

const hudOperador = document.getElementById("hud-operador");
const hudPuntos = document.getElementById("hud-puntos");
const hudAciertos = document.getElementById("hud-aciertos");
const hudTiempo = document.getElementById("hud-tiempo");
const hudEstado = document.getElementById("hud-estado");

const cinta = document.getElementById("cinta");
const escaner = document.getElementById("escaner");
const zonaContenedores = document.getElementById("zona-contenedores");

const selectFiltroTurno = document.getElementById("select-filtro-turno");
const resumenTurno = document.getElementById("resumen-turno");
const historialTbody = document.getElementById("historial-tbody");
const btnBorrarHistorial = document.getElementById("btn-borrar-historial");

function guardarHistorial() {
  // Convierte el array de objetos a texto JSON y lo guarda con la constante (sin comillas)
  localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(historial));
}

function recuperarHistorial() {
  const guardado = localStorage.getItem(CLAVE_HISTORIAL);
  // Si existe la clave, reconstruye el array; si es la primera vez (null), empieza vacío
  if (guardado !== null) {
    historial = JSON.parse(guardado);
  } else {
    historial = [];
  }
}

function renderizarHistorial() {
  historialTbody.innerHTML = "";

  if (historial.length === 0) {
    historialTbody.innerHTML = '<tr><td colspan="4">No hay turnos registrados</td></tr>';
  } else {
    // Crea una fila <tr> con 4 celdas <td> por cada turno guardado
    for (let i = 0; i < historial.length; i++) {
      const fila = document.createElement("tr");
      const campos = [
        historial[i].operador,
        historial[i].turno,
        historial[i].aciertos,
        historial[i].puntos,
      ];
      for (let j = 0; j < campos.length; j++) {
        const td = document.createElement("td");
        td.textContent = campos[j];
        fila.appendChild(td);
      }
      historialTbody.appendChild(fila);
    }
  }

  // Llama a la lógica pura para calcular estadísticas del turno seleccionado en el <select>
  const resumen = resumenPorTurno(historial, selectFiltroTurno.value);
  resumenTurno.textContent =
    "Turnos: " + resumen.partidas + " | Puntos acumulados: " + resumen.puntosTotales;
}

function iniciarJornada(event) {
  event.preventDefault(); // Evita que el formulario recargue la página al enviarse

  // Limpiamos errores previos tanto en el input de texto como en el grupo de radios
  const primerRadio = document.querySelector('input[name="turno"]');
  inputOperador.setCustomValidity("");
  if (primerRadio) {
    primerRadio.setCustomValidity("");
  }

  // FormData lee automáticamente todos los campos que tengan atributo name="..."
  const datos = new FormData(formTurno);
  const operador = datos.get("operador");
  const turno = datos.get("turno"); // Devuelve el value del radio marcado, o null si no hay ninguno

  const validacion = validarTurno(operador, turno);
  if (!validacion.valido) {
    // Asignamos el mensaje nativo de error al campo que haya fallado
    if (validacion.campo === "operador") {
      inputOperador.setCustomValidity(validacion.mensaje);
    } else if (primerRadio) {
      primerRadio.setCustomValidity(validacion.mensaje);
    }
    formTurno.reportValidity(); // Muestra el globo visual de error del navegador
    return;
  }

  operadorActual = operador.trim();
  turnoActual = turno;

  // Cambiamos de pantalla
  panelInicio.classList.add("oculto");
  panelPlanta.classList.remove("oculto");

  arrancarCinta();
}

function arrancarCinta() {
  detenerTemporizadores();
  puntos = 0;
  aciertos = 0;
  tiempoRestante = TIEMPO_JORNADA;
  velocidadCinta = 3;
  jugando = true;

  hudOperador.textContent = operadorActual;
  hudPuntos.textContent = puntos;
  hudAciertos.textContent = aciertos;
  hudTiempo.textContent = tiempoRestante;

  // Eliminamos residuos de partidas anteriores sin borrar la imagen #escaner
  const antiguos = cinta.querySelectorAll(".residuo");
  for (let i = 0; i < antiguos.length; i++) {
    antiguos[i].remove();
  }

  crearResiduo();
  idGenerador = setInterval(crearResiduo, 2200);   // Crea un residuo cada 2,2 segundos
  idCinta = setInterval(moverResiduosCinta, 30);    // Desplaza la cinta cada 30 ms
  idReloj = setInterval(tickReloj, 1000);           // Resta 1 segundo cada 1000 ms
}

function moverEscaner(event) {
  // event.clientX es la posición X del ratón respecto a TODA la ventana del navegador.
  // cinta.getBoundingClientRect().left nos dice a cuántos píxeles del borde izquierdo empieza #cinta.
  // Restando ambos obtenemos la X local dentro de la cinta; restamos la mitad del escáner para centrarlo.
  const rectCinta = cinta.getBoundingClientRect();
  const posX = event.clientX - rectCinta.left - escaner.offsetWidth / 2;

  const maxX = cinta.clientWidth - escaner.offsetWidth;
  const xLimitada = calcularLimiteHorizontal(posX, maxX);

  escaner.style.left = xLimitada + "px";
}

function activarEscaner(event) {
  // Solo actúa si la partida está en marcha y se pulsa la barra espaciadora (" ")
  if (!jugando || event.key !== " ") {
    return;
  }

  event.preventDefault(); // Evita que la barra espaciadora haga scroll hacia abajo

  const residuos = cinta.querySelectorAll(".residuo");
  const izqEscaner = escaner.offsetLeft;
  const derEscaner = escaner.offsetLeft + escaner.offsetWidth;

  for (let i = 0; i < residuos.length; i++) {
    const r = residuos[i];
    const izqR = r.offsetLeft;
    const derR = r.offsetLeft + r.offsetWidth;

    // Comprueba solapamiento horizontal entre el escáner y el residuo
    if (izqEscaner < derR && derEscaner > izqR && r.dataset.bloqueado === "true") {
      r.dataset.bloqueado = "false";
      r.classList.remove("bloqueado");
      r.querySelector("small").textContent = r.dataset.valor + " pts";
      hudEstado.textContent = "Residuo desbloqueado por el escáner";
    }
  }
}

function crearResiduo() {
  const tipos = ["organico", "plastico", "vidrio", "toxico"];
  const tipoElegido = tipos[Math.floor(Math.random() * tipos.length)];

  // Los tóxicos nunca salen bloqueados; el resto tienen un 40% de probabilidad de salir bloqueados
  const bloqueado = tipoElegido !== "toxico" && Math.random() < 0.4;

  contadorId++;
  const div = document.createElement("div");
  div.id = "residuo-" + contadorId; // Necesario para identificarlo en dataTransfer durante el Drag & Drop
  div.className = "residuo" + (bloqueado ? " bloqueado" : "");
  div.draggable = true;              // Habilita el arrastre nativo HTML5 en este div
  div.style.left = "0px";

  // Guardamos toda la información de estado en atributos data-*
  div.dataset.tipo = tipoElegido;
  div.dataset.bloqueado = bloqueado ? "true" : "false";
  div.dataset.valor = "10";
  div.dataset.arrastrando = "false";

  div.innerHTML =
    "<span>" + tipoElegido.toUpperCase() + "</span><small>" + (bloqueado ? "LOCK" : "10 pts") + "</small>";

  cinta.appendChild(div);
}

function moverResiduosCinta() {
  const residuos = cinta.querySelectorAll(".residuo");
  for (let i = 0; i < residuos.length; i++) {
    const r = residuos[i];

    // Si el usuario está arrastrando este residuo con el ratón, la cinta no lo mueve
    if (r.dataset.arrastrando === "true") {
      continue;
    }

    const nuevoLeft = r.offsetLeft + velocidadCinta;
    r.style.left = nuevoLeft + "px";

    // Si el residuo llega al final derecho de la cinta sin ser recogido
    if (nuevoLeft >= cinta.clientWidth) {
      // Si era reciclable (no tóxico), perderlo resta 3 puntos (sin bajar de 0)
      if (r.dataset.tipo !== "toxico") {
        puntos = Math.max(0, puntos - 3);
        hudPuntos.textContent = puntos;
      }
      r.remove();
    }
  }
}

function gestionarDobleClicCinta(event) {
  // Delegación profunda: aunque el usuario pinche en el <span> o <small> de dentro, .closest() sube hasta .residuo
  const residuo = event.target.closest(".residuo");
  if (!residuo) return;

  if (
    residuo.dataset.tipo !== "toxico" &&
    residuo.dataset.bloqueado === "false" &&
    residuo.dataset.duplicado !== "true"
  ) {
    const nuevoValor = Number(residuo.dataset.valor) * 2;
    residuo.dataset.valor = nuevoValor;
    residuo.dataset.duplicado = "true";
    residuo.classList.add("x2");
    residuo.querySelector("small").textContent = nuevoValor + " pts";
    hudEstado.textContent = "Valor duplicado (x2)";
  }
}

function gestionarClicDerechoCinta(event) {
  event.preventDefault(); // Bloquea el menú contextual del navegador al hacer clic derecho

  const residuo = event.target.closest(".residuo");
  if (residuo && residuo.dataset.tipo === "toxico") {
    residuo.remove();
    puntos += 15;
    hudPuntos.textContent = puntos;
    hudEstado.textContent = "Residuo tóxico neutralizado (+15 pts)";
  }
}

function gestionarInicioArrastre(event) {
  // Al empezar a arrastrar (dragstart), guardamos su id en dataTransfer y pausamos su avance
  if (event.target.classList.contains("residuo")) {
    event.dataTransfer.setData("text/plain", event.target.id);
    event.target.dataset.arrastrando = "true";
  }
}

function gestionarFinArrastre(event) {
  // Si el usuario suelta el residuo fuera de un contenedor válido, vuelve a moverse por la cinta
  if (event.target.classList.contains("residuo")) {
    event.target.dataset.arrastrando = "false";
  }
}

function permitirSoltar(event) {
  // Por defecto HTML5 prohíbe soltar elementos; llamando a preventDefault() en dragover habilitamos el drop
  const contenedor = event.target.closest(".contenedor-reciclaje");
  if (contenedor) {
    event.preventDefault();
  }
}

function gestionarSoltarEnContenedor(event) {
  event.preventDefault();

  // Usamos .closest() por si el usuario suelta encima del <strong> o <span> interior del contenedor
  const contenedor = event.target.closest(".contenedor-reciclaje");
  if (!contenedor) return;

  // Recuperamos el id guardado en dragstart y buscamos el elemento en el DOM
  const idResiduo = event.dataTransfer.getData("text/plain");
  const residuo = document.getElementById(idResiduo);
  if (!residuo) return;

  // Llamamos a la función pura de lógica pasando los datos extraídos del DOM
  const resultado = evaluarClasificacion(
    residuo.dataset.tipo,
    contenedor.dataset.tipo,
    residuo.dataset.bloqueado === "true",
    Number(residuo.dataset.valor)
  );

  puntos = Math.max(0, puntos + resultado.puntos);
  hudPuntos.textContent = puntos;
  hudEstado.textContent = resultado.mensaje;

  if (resultado.ok) {
    residuo.remove();
    aciertos++;
    hudAciertos.textContent = aciertos;

    // Dificultad progresiva: cada 5 aciertos aumenta la velocidad de la cinta
    if (aciertos % 5 === 0) {
      velocidadCinta += 1.5;
    }
  }
}

function tickReloj() {
  tiempoRestante--;
  hudTiempo.textContent = tiempoRestante;
  if (tiempoRestante <= 0) {
    finalizarJornada();
  }
}

function detenerTemporizadores() {
  clearInterval(idGenerador);
  clearInterval(idCinta);
  clearInterval(idReloj);
  idGenerador = null;
  idCinta = null;
  idReloj = null;
}

function finalizarJornada() {
  jugando = false;
  detenerTemporizadores();

  // Añadimos el turno recién jugado al principio del historial (.unshift)
  historial.unshift({
    operador: operadorActual,
    turno: turnoActual,
    aciertos: aciertos,
    puntos: puntos,
  });

  guardarHistorial();
  renderizarHistorial();

  panelPlanta.classList.add("oculto");
  panelInicio.classList.remove("oculto");
}

function borrarHistorialCompleto() {
  localStorage.removeItem(CLAVE_HISTORIAL);
  historial = [];
  renderizarHistorial();
}

function iniciarAplicacion() {
  recuperarHistorial();
  renderizarHistorial();

  formTurno.addEventListener("submit", iniciarJornada);
  cinta.addEventListener("mousemove", moverEscaner);
  document.addEventListener("keydown", activarEscaner);

  // Delegación de eventos en la cinta (sirve para todos los residuos que se vayan creando)
  cinta.addEventListener("dblclick", gestionarDobleClicCinta);
  cinta.addEventListener("contextmenu", gestionarClicDerechoCinta);
  cinta.addEventListener("dragstart", gestionarInicioArrastre);
  cinta.addEventListener("dragend", gestionarFinArrastre);

  // Delegación de Drag & Drop en el contenedor padre de las zonas de destino
  zonaContenedores.addEventListener("dragover", permitirSoltar);
  zonaContenedores.addEventListener("drop", gestionarSoltarEnContenedor);

  selectFiltroTurno.addEventListener("change", renderizarHistorial);
  btnBorrarHistorial.addEventListener("click", borrarHistorialCompleto);
}

document.addEventListener("DOMContentLoaded", iniciarAplicacion);a