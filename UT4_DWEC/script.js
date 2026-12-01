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

export function comprobarCompatibilidad(actividad, espacio) {
  // TODO: implementar respetando el orden obligatorio de validación.
  return { compatible: false, mensaje: "Función no implementada" };
}

export function obtenerEspaciosCompatibles(actividad, espaciosRecibidos) {
  // TODO: devolver un array nuevo, sin ordenar ni modificar los parámetros.
  return [];
}

// -----------------------------------------------------------------------------
// 2. PATRÓN STRATEGY
// -----------------------------------------------------------------------------

export class EstrategiaMejorAjuste {
  ordenar(actividad, espaciosRecibidos) {
    // TODO: plazas libres, distancia e id.
    return [...espaciosRecibidos];
  }
}

export class EstrategiaMenorDistancia {
  ordenar(actividad, espaciosRecibidos) {
    // TODO: distancia, plazas libres e id.
    return [...espaciosRecibidos];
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
  // TODO: compatibilidad, asignación activa e id máximo + 1.
  return { ok: false, mensaje: "Función no implementada", asignacion: null };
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
    // TODO: localizar el espacio, validar la franja, ocuparla y cambiar estado.
    return { ok: false, mensaje: "Función no implementada" };
  }
  cancelar(contexto) {
    // TODO: cancelar sin modificar ningún espacio.
    return { ok: false, mensaje: "Función no implementada" };
  }
}

export class EstadoConfirmada extends EstadoAsignacion {
  constructor() {
    super("CONFIRMADA");
  }
  realizar(contexto) {
    // TODO: cambiar a REALIZADA manteniendo la franja ocupada.
    return { ok: false, mensaje: "Función no implementada" };
  }
  cancelar(contexto) {
    // TODO: localizar el espacio, liberar la franja y cancelar.
    return { ok: false, mensaje: "Función no implementada" };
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
  // TODO: guardar { asignaciones, espacios } con la clave exacta.
}

function recuperarDatos() {
  // TODO: recuperar los datos o usar copias independientes de los iniciales.
  espacios = structuredClone(ESPACIOS_INICIALES);
  asignaciones = structuredClone(ASIGNACIONES_INICIALES);
}

function actualizarInterfazCompleta() {
  renderizarAsignaciones();
  actualizarResumen();
  actualizarBotonesEstado();
}

function buscarEspacios() {
  // TODO: localizar actividad, filtrar, elegir Strategy, ordenar, renderizar y mostrar el mensaje exacto.
  mostrarMensaje("Búsqueda pendiente de implementar", "error");
}

function crearPropuestaDesdeInterfaz() {
  // TODO: localizar objetos, llamar a crearPropuesta y, si ok, añadir, guardar y actualizar.
  mostrarMensaje("Creación pendiente de implementar", "error");
}

function ejecutarTransicion(operacion) {
  // TODO: crear AsignacionContext, ejecutar la operación y procesar el resultado.
  mostrarMensaje(`Transición ${operacion} pendiente de implementar`, "error");
}

function restablecerDatos() {
  // TODO: eliminar la clave, restaurar copias, vaciar compatibles y actualizar la interfaz.
  mostrarMensaje("Restablecimiento pendiente de implementar", "error");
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
