/*
 * IMPORTANTE
 * - No cambies los nombres ni parámetros de las funciones y métodos obligatorios.
 * - Los tests ejecutarán directamente los elementos exportados.
 * - Puedes crear funciones y métodos auxiliares.
 * - Las funciones obligatorias no deben acceder al DOM ni a localStorage.
 * - Respeta exactamente los tipos, estructuras de retorno y mensajes del enunciado.
 */

export const CLAVE_ALMACENAMIENTO = "dwec_asignaciones_espacios";

export const ACTIVIDADES_INICIALES = [
  {
    id: 1,
    nombre: "Taller de robótica",
    asistentes: 24,
    franja: "segunda",
    recursosNecesarios: ["ordenadores", "proyector"],
    prioridad: 3,
  },
  {
    id: 2,
    nombre: "Encuentro literario",
    asistentes: 42,
    franja: "primera",
    recursosNecesarios: ["micrófono"],
    prioridad: 2,
  },
  {
    id: 3,
    nombre: "Formación del profesorado",
    asistentes: 18,
    franja: "tercera",
    recursosNecesarios: ["proyector", "altavoces"],
    prioridad: 1,
  },
  {
    id: 4,
    nombre: "Reunión de coordinación",
    asistentes: 12,
    franja: "segunda",
    recursosNecesarios: [],
    prioridad: 1,
  },
  {
    id: 5,
    nombre: "Muestra audiovisual",
    asistentes: 65,
    franja: "tercera",
    recursosNecesarios: ["proyector", "altavoces", "micrófono"],
    prioridad: 3,
  },
];

export const ESPACIOS_INICIALES = [
  {
    id: 1,
    nombre: "Aula de informática 1",
    capacidad: 30,
    recursos: ["ordenadores", "proyector", "altavoces"],
    franjasOcupadas: ["primera"],
    distancia: 2,
  },
  {
    id: 2,
    nombre: "Aula de informática 2",
    capacidad: 24,
    recursos: ["ordenadores", "proyector"],
    franjasOcupadas: [],
    distancia: 4,
  },
  {
    id: 3,
    nombre: "Salón de actos",
    capacidad: 80,
    recursos: ["proyector", "altavoces", "micrófono"],
    franjasOcupadas: ["primera"],
    distancia: 6,
  },
  {
    id: 4,
    nombre: "Biblioteca",
    capacidad: 42,
    recursos: ["micrófono", "proyector"],
    franjasOcupadas: [],
    distancia: 3,
  },
  {
    id: 5,
    nombre: "Aula polivalente",
    capacidad: 30,
    recursos: ["proyector", "altavoces"],
    franjasOcupadas: ["segunda"],
    distancia: 1,
  },
  {
    id: 6,
    nombre: "Aula ordinaria",
    capacidad: 18,
    recursos: ["proyector"],
    franjasOcupadas: [],
    distancia: 2,
  },
];

export const ASIGNACIONES_INICIALES = [
  {
    id: 1,
    actividadId: 3,
    espacioId: 5,
    franja: "tercera",
    estado: "CONFIRMADA",
  },
  {
    id: 4,
    actividadId: 2,
    espacioId: 4,
    franja: "primera",
    estado: "REALIZADA",
  },
];

let espacios = structuredClone(ESPACIOS_INICIALES);
let asignaciones = structuredClone(ASIGNACIONES_INICIALES);
let espaciosCompatiblesActuales = [];

// -----------------------------------------------------------------------------
// 1. LÓGICA OBLIGATORIA
// -----------------------------------------------------------------------------

function normalizarTexto(texto) {
  return String(texto).trim().toLowerCase();
}

export function comprobarCompatibilidad(actividad, espacio) {
  if (espacio.capacidad < actividad.asistentes) {
    return { compatible: false, mensaje: "Capacidad insuficiente" };
  }

  if (espacio.franjasOcupadas.includes(actividad.franja)) {
    return { compatible: false, mensaje: "Franja no disponible" };
  }

  var recursosFaltan = [];
  for (var i = 0; i < actividad.recursosNecesarios.length; i++) {
    var recursoNecesario = actividad.recursosNecesarios[i];
    var encontrado = false;
    for (var j = 0; j < espacio.recursos.length; j++) {
      if (normalizarTexto(espacio.recursos[j]) === normalizarTexto(recursoNecesario)) {
        encontrado = true;
        break;
      }
    }
    if (encontrado === false) {
      recursosFaltan.push(recursoNecesario);
    }
  }

  if (recursosFaltan.length > 0) {
    return { compatible: false, mensaje: "Faltan recursos: " + recursosFaltan.join(", ") };
  }

  return { compatible: true, mensaje: "Espacio compatible" };
}

export function obtenerEspaciosCompatibles(actividad, espaciosRecibidos) {
  var resultado = [];
  for (var i = 0; i < espaciosRecibidos.length; i++) {
    var espacio = espaciosRecibidos[i];
    var comprobacion = comprobarCompatibilidad(actividad, espacio);
    if (comprobacion.compatible === true) {
      resultado.push(espacio);
    }
  }
  return resultado;
}

// -----------------------------------------------------------------------------
// 2. PATRÓN STRATEGY
// -----------------------------------------------------------------------------

export class EstrategiaMejorAjuste {
  ordenar(actividad, espaciosRecibidos) {
    var copia = [...espaciosRecibidos];
    copia.sort(function (a, b) {
      var plazasA = a.capacidad - actividad.asistentes;
      var plazasB = b.capacidad - actividad.asistentes;
      if (plazasA !== plazasB) {
        return plazasA - plazasB;
      }
      if (a.distancia !== b.distancia) {
        return a.distancia - b.distancia;
      }
      return a.id - b.id;
    });
    return copia;
  }
}

export class EstrategiaMenorDistancia {
  ordenar(actividad, espaciosRecibidos) {
    var copia = [...espaciosRecibidos];
    copia.sort(function (a, b) {
      if (a.distancia !== b.distancia) {
        return a.distancia - b.distancia;
      }
      var plazasA = a.capacidad - actividad.asistentes;
      var plazasB = b.capacidad - actividad.asistentes;
      if (plazasA !== plazasB) {
        return plazasA - plazasB;
      }
      return a.id - b.id;
    });
    return copia;
  }
}

export class OrdenadorEspacios {
  constructor(estrategia) {
    this.estrategia = estrategia;
  }
  cambiarEstrategia(estrategia) {
    this.estrategia = estrategia;
  }
  ordenar(actividad, espaciosRecibidos) {
    return this.estrategia.ordenar(actividad, espaciosRecibidos);
  }
}

export function crearPropuesta(asignacionesRecibidas, actividad, espacio) {
  var comprobacion = comprobarCompatibilidad(actividad, espacio);
  if (comprobacion.compatible === false) {
    return { ok: false, mensaje: comprobacion.mensaje, asignacion: null };
  }

  for (var i = 0; i < asignacionesRecibidas.length; i++) {
    var asignacionActual = asignacionesRecibidas[i];
    if (asignacionActual.actividadId === actividad.id) {
      if (asignacionActual.estado === "PROPUESTA" || asignacionActual.estado === "CONFIRMADA") {
        return { ok: false, mensaje: "La actividad ya tiene una asignación activa", asignacion: null };
      }
    }
  }

  var maxId = 0;
  for (var j = 0; j < asignacionesRecibidas.length; j++) {
    if (asignacionesRecibidas[j].id > maxId) {
      maxId = asignacionesRecibidas[j].id;
    }
  }
  var nuevoId = maxId + 1;

  var nuevaAsignacion = {
    id: nuevoId,
    actividadId: actividad.id,
    espacioId: espacio.id,
    franja: actividad.franja,
    estado: "PROPUESTA",
  };

  return { ok: true, mensaje: "Propuesta creada", asignacion: nuevaAsignacion };
}

// -----------------------------------------------------------------------------
// 3. PATRÓN STATE
// -----------------------------------------------------------------------------

export class EstadoAsignacion {
  constructor(nombre) {
    this.nombre = nombre;
  }
  operacionProhibida(operacion) {
    return {
      ok: false,
      mensaje: `No se puede ${operacion} una asignación en estado ${this.nombre}`,
    };
  }
  confirmar() {
    return this.operacionProhibida("confirmar");
  }
  realizar() {
    return this.operacionProhibida("realizar");
  }
  cancelar() {
    return this.operacionProhibida("cancelar");
  }
}

export class EstadoPropuesta extends EstadoAsignacion {
  constructor() {
    super("PROPUESTA");
  }
  confirmar(contexto) {
    var espacioEncontrado = null;
    for (var i = 0; i < contexto.espacios.length; i++) {
      if (contexto.espacios[i].id === contexto.asignacion.espacioId) {
        espacioEncontrado = contexto.espacios[i];
        break;
      }
    }

    if (espacioEncontrado === null) {
      return { ok: false, mensaje: "Espacio no encontrado" };
    }

    if (espacioEncontrado.franjasOcupadas.includes(contexto.asignacion.franja)) {
      return { ok: false, mensaje: "La franja ya está ocupada en el espacio" };
    }

    espacioEncontrado.franjasOcupadas.push(contexto.asignacion.franja);
    contexto.cambiarEstado(new EstadoConfirmada());
    return { ok: true, mensaje: "Asignación confirmada" };
  }
  cancelar(contexto) {
    contexto.cambiarEstado(new EstadoCancelada());
    return { ok: true, mensaje: "Asignación cancelada" };
  }
}

export class EstadoConfirmada extends EstadoAsignacion {
  constructor() {
    super("CONFIRMADA");
  }
  realizar(contexto) {
    contexto.cambiarEstado(new EstadoRealizada());
    return { ok: true, mensaje: "Asignación realizada" };
  }
  cancelar(contexto) {
    var espacioEncontrado = null;
    for (var i = 0; i < contexto.espacios.length; i++) {
      if (contexto.espacios[i].id === contexto.asignacion.espacioId) {
        espacioEncontrado = contexto.espacios[i];
        break;
      }
    }

    if (espacioEncontrado === null) {
      return { ok: false, mensaje: "Espacio no encontrado" };
    }

    var nuevasFranjas = [];
    for (var j = 0; j < espacioEncontrado.franjasOcupadas.length; j++) {
      if (espacioEncontrado.franjasOcupadas[j] !== contexto.asignacion.franja) {
        nuevasFranjas.push(espacioEncontrado.franjasOcupadas[j]);
      }
    }
    espacioEncontrado.franjasOcupadas = nuevasFranjas;

    contexto.cambiarEstado(new EstadoCancelada());
    return { ok: true, mensaje: "Asignación cancelada" };
  }
}

export class EstadoRealizada extends EstadoAsignacion {
  constructor() {
    super("REALIZADA");
  }
}
export class EstadoCancelada extends EstadoAsignacion {
  constructor() {
    super("CANCELADA");
  }
}

export function crearEstado(nombreEstado) {
  const estados = {
    PROPUESTA: () => new EstadoPropuesta(),
    CONFIRMADA: () => new EstadoConfirmada(),
    REALIZADA: () => new EstadoRealizada(),
    CANCELADA: () => new EstadoCancelada(),
  };
  const fabrica = estados[nombreEstado];
  if (!fabrica) throw new Error(`Estado no válido: ${nombreEstado}`);
  return fabrica();
}

export class AsignacionContext {
  constructor(asignacion, espaciosRecibidos) {
    this.asignacion = asignacion;
    this.espacios = espaciosRecibidos;
    this.estado = crearEstado(asignacion.estado);
  }
  cambiarEstado(nuevoEstado) {
    this.asignacion.estado = nuevoEstado.nombre;
    this.estado = nuevoEstado;
  }
  confirmar() {
    return this.estado.confirmar(this);
  }
  realizar() {
    return this.estado.realizar(this);
  }
  cancelar() {
    return this.estado.cancelar(this);
  }
}

// -----------------------------------------------------------------------------
// 4. DOM Y PERSISTENCIA
// Las funciones de apoyo están preparadas para que el examen se centre en la
// conexión entre la lógica, los eventos y el almacenamiento.
// -----------------------------------------------------------------------------

const $ = (selector) => document.querySelector(selector);
const elementos = {
  actividad: $("#actividad-select"),
  estrategia: $("#estrategia-select"),
  espacio: $("#espacio-select"),
  asignacion: $("#asignacion-select"),
  buscar: $("#buscar-btn"),
  crear: $("#crear-propuesta-btn"),
  confirmar: $("#confirmar-btn"),
  realizar: $("#realizar-btn"),
  cancelar: $("#cancelar-btn"),
  restablecer: $("#restablecer-btn"),
  mensaje: $("#mensaje"),
  tbody: $("#asignaciones-tbody"),
  propuestas: $("#resumen-propuestas"),
  confirmadas: $("#resumen-confirmadas"),
  realizadas: $("#resumen-realizadas"),
  canceladas: $("#resumen-canceladas"),
  ocupados: $("#resumen-espacios-ocupados"),
};

function mostrarMensaje(texto, tipo = "normal") {
  elementos.mensaje.textContent = texto;
  elementos.mensaje.className = `mensaje${tipo === "error" ? " mensaje--error" : tipo === "exito" ? " mensaje--exito" : ""}`;
}

function cargarSelectorActividades() {
  elementos.actividad.innerHTML =
    '<option value="">Selecciona una actividad</option>';
  for (const actividad of ACTIVIDADES_INICIALES) {
    const opcion = document.createElement("option");
    opcion.value = actividad.id;
    opcion.textContent = `${actividad.nombre} · ${actividad.franja}`;
    elementos.actividad.append(opcion);
  }
}

function vaciarSelectorEspacios() {
  espaciosCompatiblesActuales = [];
  elementos.espacio.innerHTML =
    '<option value="">Realiza una búsqueda</option>';
  elementos.espacio.disabled = true;
  elementos.crear.disabled = true;
}

function renderizarEspaciosCompatibles(lista) {
  elementos.espacio.innerHTML =
    '<option value="">Selecciona un espacio</option>';
  for (const espacio of lista) {
    const opcion = document.createElement("option");
    opcion.value = espacio.id;
    opcion.textContent = `${espacio.nombre} · capacidad ${espacio.capacidad} · distancia ${espacio.distancia}`;
    elementos.espacio.append(opcion);
  }
  elementos.espacio.disabled = lista.length === 0;
  elementos.crear.disabled = true;
}

function nombreActividad(id) {
  return (
    ACTIVIDADES_INICIALES.find((item) => item.id === id)?.nombre ??
    "Actividad no encontrada"
  );
}
function nombreEspacio(id) {
  return (
    espacios.find((item) => item.id === id)?.nombre ?? "Espacio no encontrado"
  );
}

function renderizarAsignaciones() {
  elementos.tbody.innerHTML = "";
  elementos.asignacion.innerHTML =
    '<option value="">Selecciona una asignación</option>';
  if (asignaciones.length === 0)
    elementos.tbody.innerHTML =
      '<tr><td colspan="5" class="tabla-vacia">No hay asignaciones</td></tr>';
  for (const asignacion of asignaciones) {
    const fila = document.createElement("tr");
    for (const valor of [
      asignacion.id,
      nombreActividad(asignacion.actividadId),
      nombreEspacio(asignacion.espacioId),
      asignacion.franja,
    ]) {
      const celda = document.createElement("td");
      celda.textContent = valor;
      fila.append(celda);
    }
    const celdaEstado = document.createElement("td");
    const estado = document.createElement("span");
    estado.className = `estado estado--${asignacion.estado.toLowerCase()}`;
    estado.textContent = asignacion.estado;
    celdaEstado.append(estado);
    fila.append(celdaEstado);
    elementos.tbody.append(fila);
    const opcion = document.createElement("option");
    opcion.value = asignacion.id;
    opcion.textContent = `#${asignacion.id} · ${nombreActividad(asignacion.actividadId)} · ${asignacion.estado}`;
    elementos.asignacion.append(opcion);
  }
  actualizarBotonesEstado();
}

function actualizarResumen() {
  const contar = (estado) =>
    asignaciones.filter((a) => a.estado === estado).length;
  elementos.propuestas.textContent = contar("PROPUESTA");
  elementos.confirmadas.textContent = contar("CONFIRMADA");
  elementos.realizadas.textContent = contar("REALIZADA");
  elementos.canceladas.textContent = contar("CANCELADA");
  elementos.ocupados.textContent = espacios.filter(
    (e) => e.franjasOcupadas.length > 0,
  ).length;
}

function asignacionSeleccionada() {
  const id = Number(elementos.asignacion.value);
  return asignaciones.find((a) => a.id === id);
}
function actualizarBotonesEstado() {
  const estado = asignacionSeleccionada()?.estado;
  elementos.confirmar.disabled = estado !== "PROPUESTA";
  elementos.realizar.disabled = estado !== "CONFIRMADA";
  elementos.cancelar.disabled = !["PROPUESTA", "CONFIRMADA"].includes(estado);
}

function guardarDatos() {
  var datos = {
    asignaciones: asignaciones,
    espacios: espacios,
  };
  localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(datos));
}

function recuperarDatos() {
  var texto = localStorage.getItem(CLAVE_ALMACENAMIENTO);
  if (texto === null) {
    espacios = structuredClone(ESPACIOS_INICIALES);
    asignaciones = structuredClone(ASIGNACIONES_INICIALES);
    return;
  }

  try {
    var datos = JSON.parse(texto);
    if (datos && Array.isArray(datos.asignaciones) && Array.isArray(datos.espacios)) {
      asignaciones = structuredClone(datos.asignaciones);
      espacios = structuredClone(datos.espacios);
    } else {
      espacios = structuredClone(ESPACIOS_INICIALES);
      asignaciones = structuredClone(ASIGNACIONES_INICIALES);
    }
  } catch (error) {
    espacios = structuredClone(ESPACIOS_INICIALES);
    asignaciones = structuredClone(ASIGNACIONES_INICIALES);
  }
}

function actualizarInterfazCompleta() {
  renderizarAsignaciones();
  actualizarResumen();
  actualizarBotonesEstado();
}

function buscarEspacios() {
  var idActividad = Number(elementos.actividad.value);
  var actividad = null;

  for (var i = 0; i < ACTIVIDADES_INICIALES.length; i++) {
    if (ACTIVIDADES_INICIALES[i].id === idActividad) {
      actividad = ACTIVIDADES_INICIALES[i];
      break;
    }
  }

  if (actividad === null) {
    vaciarSelectorEspacios();
    mostrarMensaje("Selecciona una actividad", "error");
    return;
  }

  var compatibles = obtenerEspaciosCompatibles(actividad, espacios);

  var estrategiaSeleccionada = elementos.estrategia.value;
  var estrategia;
  if (estrategiaSeleccionada === "menor-distancia") {
    estrategia = new EstrategiaMenorDistancia();
  } else {
    estrategia = new EstrategiaMejorAjuste();
  }

  var ordenador = new OrdenadorEspacios(estrategia);
  espaciosCompatiblesActuales = ordenador.ordenar(actividad, compatibles);
  renderizarEspaciosCompatibles(espaciosCompatiblesActuales);

  if (espaciosCompatiblesActuales.length === 0) {
    mostrarMensaje("No hay espacios compatibles", "error");
  } else {
    mostrarMensaje("Se han encontrado " + espaciosCompatiblesActuales.length + " espacios compatibles", "exito");
  }
}

function crearPropuestaDesdeInterfaz() {
  var idActividad = Number(elementos.actividad.value);
  var actividad = null;
  for (var i = 0; i < ACTIVIDADES_INICIALES.length; i++) {
    if (ACTIVIDADES_INICIALES[i].id === idActividad) {
      actividad = ACTIVIDADES_INICIALES[i];
      break;
    }
  }

  var idEspacio = Number(elementos.espacio.value);
  var espacio = null;
  for (var j = 0; j < espacios.length; j++) {
    if (espacios[j].id === idEspacio) {
      espacio = espacios[j];
      break;
    }
  }

  if (actividad === null) {
    mostrarMensaje("Selecciona una actividad", "error");
    return;
  }
  if (espacio === null) {
    mostrarMensaje("Selecciona un espacio compatible", "error");
    return;
  }

  var resultado = crearPropuesta(asignaciones, actividad, espacio);
  if (resultado.ok === true) {
    asignaciones.push(resultado.asignacion);
    guardarDatos();
    actualizarInterfazCompleta();
    elementos.asignacion.value = String(resultado.asignacion.id);
    actualizarBotonesEstado();
    mostrarMensaje(resultado.mensaje, "exito");
  } else {
    mostrarMensaje(resultado.mensaje, "error");
  }
}

function ejecutarTransicion(operacion) {
  var asignacion = asignacionSeleccionada();
  if (!asignacion) {
    mostrarMensaje("Selecciona una asignación", "error");
    return;
  }

  var contexto = new AsignacionContext(asignacion, espacios);
  var resultado;

  if (operacion === "confirmar") {
    resultado = contexto.confirmar();
  } else if (operacion === "realizar") {
    resultado = contexto.realizar();
  } else if (operacion === "cancelar") {
    resultado = contexto.cancelar();
  } else {
    resultado = { ok: false, mensaje: "Operación no válida" };
  }

  if (resultado.ok === true) {
    guardarDatos();
    actualizarInterfazCompleta();
    elementos.asignacion.value = String(asignacion.id);
    actualizarBotonesEstado();
    mostrarMensaje(resultado.mensaje, "exito");
  } else {
    mostrarMensaje(resultado.mensaje, "error");
  }
}

function restablecerDatos() {
  localStorage.removeItem(CLAVE_ALMACENAMIENTO);
  espacios = structuredClone(ESPACIOS_INICIALES);
  asignaciones = structuredClone(ASIGNACIONES_INICIALES);
  vaciarSelectorEspacios();
  elementos.actividad.value = "";
  elementos.asignacion.value = "";
  actualizarInterfazCompleta();
  mostrarMensaje("Datos restablecidos correctamente", "exito");
}

function registrarEventos() {
  elementos.buscar.addEventListener("click", buscarEspacios);
  elementos.espacio.addEventListener("change", () => {
    elementos.crear.disabled = !elementos.espacio.value;
  });
  elementos.crear.addEventListener("click", crearPropuestaDesdeInterfaz);
  elementos.asignacion.addEventListener("change", actualizarBotonesEstado);
  elementos.confirmar.addEventListener("click", () =>
    ejecutarTransicion("confirmar"),
  );
  elementos.realizar.addEventListener("click", () =>
    ejecutarTransicion("realizar"),
  );
  elementos.cancelar.addEventListener("click", () =>
    ejecutarTransicion("cancelar"),
  );
  elementos.restablecer.addEventListener("click", restablecerDatos);
  elementos.actividad.addEventListener("change", vaciarSelectorEspacios);
  elementos.estrategia.addEventListener("change", vaciarSelectorEspacios);
}

function iniciarAplicacion() {
  recuperarDatos();
  cargarSelectorActividades();
  vaciarSelectorEspacios();
  actualizarInterfazCompleta();
  registrarEventos();
  mostrarMensaje("Aplicación preparada. Completa los bloques TODO.");
}

document.addEventListener("DOMContentLoaded", iniciarAplicacion);
