export const CLAVE_CLASIFICACION = "dwec_convoy_orbital";

// Estado persistente
let clasificacion = [];

// Estado de partida
let jugando = false;
let codigoActual = "";
let sectorActual = "alfa";
let puntos = 0;
let escudo = 100;
let dronX = 300;
let dronY = 310;

let idGenerador = null;
let idBucle = null;

// -----------------------------------------------------------------------------
// 1. LÓGICA OBLIGATORIA (SIN ACCESO A DOM NI localStorage)
// -----------------------------------------------------------------------------

export function validarMision(codigo, sector) {
  // Patrón: empieza por "MS-", seguido de exactamente 3 dígitos y termina
  const rgexp = /^MS-[0-9]{3}$/;

  // 1º Validamos el código (protegiendo contra null/undefined antes de .trim())
  if (!codigo || !rgexp.test(codigo.trim())) {
    return { valido: false, mensaje: "Código inválido (ej. MS-104)" };
  }

  // 2º Validamos que el sector sea uno de los dos permitidos
  if (sector !== "alfa" && sector !== "beta") {
    return { valido: false, mensaje: "Sector no operativo" };
  }

  // 3º Si pasa ambas reglas, devolvemos éxito
  return { valido: true, mensaje: "Misión autorizada" };
}

export function calcularCoordenadasLimitadas(x, y, maxX, maxY) {
  // Frenamos los valores dentro del rango [0, maxX] y [0, maxY]
  if (x < 0) x = 0;
  if (x > maxX) x = maxX;
  if (y < 0) y = 0;
  if (y > maxY) y = maxY;

  // Redondeamos al entero más cercano para evitar decimales en coordenadas de píxeles
  return {
    x: Math.round(x),
    y: Math.round(y),
  };
}

export function detectarImpacto(cajaA, cajaB) {
  // Colisión AABB entre dos objetos planos { left, top, width, height }
  return (
    cajaA.left < cajaB.left + cajaB.width &&
    cajaA.left + cajaA.width > cajaB.left &&
    cajaA.top < cajaB.top + cajaB.height &&
    cajaA.top + cajaA.height > cajaB.top
  );
}

export function calcularPuntosCaptura(tipoObjeto, sobrecargado, sector) {
  // Solo las balizas suman puntos al capturarlas
  if (tipoObjeto !== "baliza") {
    return 0;
  }

  // 10 puntos base, o 20 si el jugador la sobrecargó con clic izquierdo
  let total = sobrecargado === true ? 20 : 10;

  // Bonificación extra por jugar en el sector Beta
  if (sector === "beta") {
    total += 5;
  }

  return total;
}

export function ordenarClasificacion(listaActual, nuevoRegistro) {
  // Clonamos profundamente para no mutar listaActual ni sus objetos internos
  const copia = structuredClone(listaActual);
  copia.push(structuredClone(nuevoRegistro));

  // Ordenación con función tradicional:
  // 1º Puntos de mayor a menor
  // 2º En caso de empate, código alfabético ascendente (A-Z)
  copia.sort(function (a, b) {
    if (b.puntos !== a.puntos) {
      return b.puntos - a.puntos;
    }
    return a.codigo.localeCompare(b.codigo);
  });

  // Devolvemos como máximo los 5 mejores registros
  return copia.slice(0, 5);
}

// -----------------------------------------------------------------------------
// 2. INTERFAZ, EVENTOS Y PERSISTENCIA
// -----------------------------------------------------------------------------

const panelLanzamiento = document.getElementById("panel-lanzamiento");
const panelSector = document.getElementById("panel-sector");
const formLanzamiento = document.getElementById("form-lanzamiento");
const inputCodigo = document.getElementById("input-codigo");

const hudCodigo = document.getElementById("hud-codigo");
const hudPuntos = document.getElementById("hud-puntos");
const hudEscudo = document.getElementById("hud-escudo");
const chkRaton = document.getElementById("chk-raton");

const sector = document.getElementById("sector");
const dron = document.getElementById("dron");
const tablaBody = document.getElementById("tabla-body");
const btnLimpiar = document.getElementById("btn-limpiar");

function guardarClasificacion() {
  // Serializamos el array de objetos a texto JSON usando la constante sin comillas
  localStorage.setItem(CLAVE_CLASIFICACION, JSON.stringify(clasificacion));
}

function recuperarClasificacion() {
  const guardado = localStorage.getItem(CLAVE_CLASIFICACION);
  // Si existe la clave, reconstruimos el array; si es null, empezamos con array vacío
  if (guardado !== null) {
    clasificacion = JSON.parse(guardado);
  } else {
    clasificacion = [];
  }
}

function renderizarClasificacion() {
  tablaBody.innerHTML = "";
  if (clasificacion.length === 0) {
    tablaBody.innerHTML = '<tr><td colspan="4">Sin misiones registradas</td></tr>';
    return;
  }

  for (let i = 0; i < clasificacion.length; i++) {
    const fila = document.createElement("tr");
    const celdas = [
      "#" + (i + 1),
      clasificacion[i].codigo,
      clasificacion[i].sector,
      clasificacion[i].puntos,
    ];
    for (let j = 0; j < celdas.length; j++) {
      const td = document.createElement("td");
      td.textContent = celdas[j];
      fila.appendChild(td);
    }
    tablaBody.appendChild(fila);
  }
}

function iniciarMision(event) {
  event.preventDefault(); // Evitamos que el formulario recargue la página

  // Paso 1: Limpiar cualquier error nativo previo del input
  inputCodigo.setCustomValidity("");

  // Paso 2: Leer los campos del formulario mediante FormData (usa el atributo name="...")
  const datos = new FormData(formLanzamiento);
  const codigo = datos.get("codigo");
  const sectorElegido = datos.get("sector");

  // Paso 3: Llamar a la función pura de validación
  const validacion = validarMision(codigo, sectorElegido);
  if (!validacion.valido) {
    // Mostramos el globo de error nativo del navegador sobre #input-codigo
    inputCodigo.setCustomValidity(validacion.mensaje);
    formLanzamiento.reportValidity();
    return;
  }

  // Si todo es válido, guardamos datos de sesión y cambiamos de panel
  codigoActual = codigo.trim();
  sectorActual = sectorElegido;

  panelLanzamiento.classList.add("oculto");
  panelSector.classList.remove("oculto");
  arrancarPartida();
}

function arrancarPartida() {
  detenerTemporizadores();
  puntos = 0;
  escudo = 100;
  jugando = true;

  hudCodigo.textContent = codigoActual;
  hudPuntos.textContent = puntos;
  hudEscudo.textContent = escudo;

  const antiguos = sector.querySelectorAll(".baliza, .meteorito");
  for (let i = 0; i < antiguos.length; i++) {
    antiguos[i].remove();
  }

  dronX = Math.floor((sector.clientWidth - dron.offsetWidth) / 2);
  dronY = sector.clientHeight - dron.offsetHeight - 15;
  dron.classList.remove("invertido");
  dron.style.left = dronX + "px";
  dron.style.top = dronY + "px";

  idGenerador = setInterval(crearElementoEspacial, 1300);
  idBucle = setInterval(actualizarSector, 35);
}

function moverConTeclado(event) {
  if (!jugando) {
    return;
  }

  const paso = 20;
  let nuevaX = dronX;
  let nuevaY = dronY;

  if (event.key === "ArrowRight") {
    nuevaX += paso;
    dron.classList.remove("invertido");
  } else if (event.key === "ArrowLeft") {
    nuevaX -= paso;
    dron.classList.add("invertido");
  } else if (event.key === "ArrowDown") {
    nuevaY += paso;
  } else if (event.key === "ArrowUp") {
    nuevaY -= paso;
  } else {
    // Si pulsa otra tecla (F5, F12, etc.), salimos sin bloquearla
    return;
  }

  event.preventDefault(); // Evita que las flechas desplacen el scroll

  const maxX = sector.clientWidth - dron.offsetWidth;
  const maxY = sector.clientHeight - dron.offsetHeight;
  const pos = calcularCoordenadasLimitadas(nuevaX, nuevaY, maxX, maxY);

  dronX = pos.x;
  dronY = pos.y;
  dron.style.left = dronX + "px";
  dron.style.top = dronY + "px";
}

function moverConRaton(event) {
  // Solo sigue al ratón si la partida está activa y el checkbox está marcado
  if (!jugando || !chkRaton.checked) {
    return;
  }

  // Convertimos coordenadas de ventana (clientX/Y) a coordenadas internas de #sector
  const rectSector = sector.getBoundingClientRect();
  const xCentrada = event.clientX - rectSector.left - dron.offsetWidth / 2;
  const yCentrada = event.clientY - rectSector.top - dron.offsetHeight / 2;

  const maxX = sector.clientWidth - dron.offsetWidth;
  const maxY = sector.clientHeight - dron.offsetHeight;
  const pos = calcularCoordenadasLimitadas(xCentrada, yCentrada, maxX, maxY);

  // Orientamos la imagen según hacia dónde se desplace el ratón
  if (pos.x < dronX) {
    dron.classList.add("invertido");
  } else if (pos.x > dronX) {
    dron.classList.remove("invertido");
  }

  dronX = pos.x;
  dronY = pos.y;
  dron.style.left = dronX + "px";
  dron.style.top = dronY + "px";
}

function crearElementoEspacial() {
  const esBaliza = Math.random() < 0.6;
  const div = document.createElement("div");

  if (esBaliza) {
    div.className = "baliza";
    div.dataset.sobrecargada = "false";
    div.innerHTML = "<span>+10</span>";
  } else {
    div.className = "meteorito";
    div.innerHTML = "<span>☄️</span>";
  }

  div.style.top = "0px";
  // 1º Insertamos en el DOM para que div.offsetWidth tenga su ancho real (36px) y no 0
  sector.appendChild(div);

  // 2º Calculamos la posición horizontal aleatoria sin salirse por la derecha
  const maxLeft = sector.clientWidth - div.offsetWidth;
  div.style.left = Math.round(Math.random() * maxLeft) + "px";
}

function gestionarClicIzquierdo(event) {
  if (!jugando) {
    return;
  }

  // Delegación profunda: aunque el usuario pinche en el <span> interior, .closest() sube a .baliza
  const baliza = event.target.closest(".baliza");
  if (baliza && baliza.dataset.sobrecargada !== "true") {
    baliza.dataset.sobrecargada = "true";
    baliza.classList.add("sobrecargada");
    baliza.querySelector("span").textContent = "+20";
  }
}

function gestionarClicDerecho(event) {
  event.preventDefault(); // Anula siempre el menú contextual del navegador dentro de #sector

  if (!jugando) {
    return;
  }

  const meteorito = event.target.closest(".meteorito");
  if (meteorito) {
    meteorito.remove();
    puntos = Math.max(0, puntos - 5); // Penalización de -5 puntos sin bajar de 0
    hudPuntos.textContent = puntos;
  }
}

// Función auxiliar para traducir un elemento DOM a { left, top, width, height }
function obtenerCaja(elemento) {
  return {
    left: elemento.offsetLeft,
    top: elemento.offsetTop,
    width: elemento.offsetWidth,
    height: elemento.offsetHeight,
  };
}

function actualizarSector() {
  const elementos = sector.querySelectorAll(".baliza, .meteorito");
  const cajaDron = obtenerCaja(dron);

  for (let i = 0; i < elementos.length; i++) {
    const item = elementos[i];
    const nuevoTop = item.offsetTop + 6;
    item.style.top = nuevoTop + "px";

    const cajaItem = obtenerCaja(item);

    // 1. Comprobamos si el elemento choca con el dron
    if (detectarImpacto(cajaDron, cajaItem)) {
      if (item.classList.contains("baliza")) {
        const ganados = calcularPuntosCaptura(
          "baliza",
          item.dataset.sobrecargada === "true",
          sectorActual
        );
        puntos += ganados;
        hudPuntos.textContent = puntos;
        item.remove();
      } else {
        escudo = Math.max(0, escudo - 25);
        hudEscudo.textContent = escudo;
        item.remove();

        if (escudo <= 0) {
          finalizarMision();
          return;
        }
      }
    } else if (nuevoTop + item.offsetHeight >= sector.clientHeight) {
      // 2. Si llega al fondo sin tocar el dron, los meteoritos dañan el escudo (-10%)
      if (item.classList.contains("meteorito")) {
        escudo = Math.max(0, escudo - 10);
        hudEscudo.textContent = escudo;
        item.remove();

        if (escudo <= 0) {
          finalizarMision();
          return;
        }
      } else {
        item.remove();
      }
    }
  }
}

function detenerTemporizadores() {
  clearInterval(idGenerador);
  clearInterval(idBucle);
  idGenerador = null;
  idBucle = null;
}

function finalizarMision() {
  jugando = false;
  detenerTemporizadores();

  const nuevoRegistro = {
    codigo: codigoActual,
    sector: sectorActual,
    puntos: puntos,
  };

  clasificacion = ordenarClasificacion(clasificacion, nuevoRegistro);
  guardarClasificacion();
  renderizarClasificacion();

  panelSector.classList.add("oculto");
  panelLanzamiento.classList.remove("oculto");
}

function limpiarHistorial() {
  localStorage.removeItem(CLAVE_CLASIFICACION);
  clasificacion = [];
  renderizarClasificacion();
}

function iniciarAplicacion() {
  recuperarClasificacion();
  renderizarClasificacion();

  formLanzamiento.addEventListener("submit", iniciarMision);
  document.addEventListener("keydown", moverConTeclado);
  sector.addEventListener("mousemove", moverConRaton);
  sector.addEventListener("click", gestionarClicIzquierdo);
  sector.addEventListener("contextmenu", gestionarClicDerecho);
  btnLimpiar.addEventListener("click", limpiarHistorial);
}

document.addEventListener("DOMContentLoaded", iniciarAplicacion);