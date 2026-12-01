const CLAVE = 'dwec_asignaciones_espacios';

const ACTIVIDADES_INICIALES = [
  { id: 1, nombre: 'Taller de robótica', asistentes: 24, franja: 'segunda', recursosNecesarios: ['ordenadores', 'proyector'], prioridad: 3 },
  { id: 2, nombre: 'Reunión de tutores', asistentes: 8, franja: 'primera', recursosNecesarios: ['proyector'], prioridad: 1 },
  { id: 3, nombre: 'Formación de primeros auxilios', asistentes: 30, franja: 'tercera', recursosNecesarios: ['camillas', 'botiquín'], prioridad: 2 },
  { id: 4, nombre: 'Charla de orientación', asistentes: 60, franja: 'segunda', recursosNecesarios: ['micrófono', 'proyector'], prioridad: 3 },
  { id: 5, nombre: 'Grupo de trabajo', asistentes: 6, franja: 'primera', recursosNecesarios: [], prioridad: 1 }
];

const ESPACIOS_INICIALES = [
  { id: 1, nombre: 'Aula de informática 1', capacidad: 30, recursos: ['ordenadores', 'proyector', 'altavoces'], franjasOcupadas: ['primera'], distancia: 2 },
  { id: 2, nombre: 'Aula de informática 2', capacidad: 28, recursos: ['ordenadores', 'proyector'], franjasOcupadas: [], distancia: 5 },
  { id: 3, nombre: 'Salón de actos', capacidad: 120, recursos: ['proyector', 'micrófono', 'altavoces'], franjasOcupadas: ['tercera'], distancia: 8 },
  { id: 4, nombre: 'Aula 12', capacidad: 25, recursos: ['proyector'], franjasOcupadas: ['segunda'], distancia: 3 },
  { id: 5, nombre: 'Taller', capacidad: 20, recursos: ['camillas', 'botiquín'], franjasOcupadas: [], distancia: 1 }
];

const ASIGNACIONES_INICIALES = [];

export function comprobarCompatibilidad(actividad, espacio) {
  if (espacio.capacidad < actividad.asistentes) {
    return { compatible: false, mensaje: 'Capacidad insuficiente' };
  }
  if (espacio.franjasOcupadas.includes(actividad.franja)) {
    return { compatible: false, mensaje: 'Franja no disponible' };
  }
  const faltan = [];
  for (let i = 0; i < actividad.recursosNecesarios.length; i++) {
    const buscado = actividad.recursosNecesarios[i].trim().toLowerCase();
    let encontrado = false;
    for (let j = 0; j < espacio.recursos.length; j++) {
      if (espacio.recursos[j].trim().toLowerCase() === buscado) {
        encontrado = true;
      }
    }
    if (!encontrado) {
      faltan.push(actividad.recursosNecesarios[i]);
    }
  }
  if (faltan.length > 0) {
    return { compatible: false, mensaje: 'Faltan recursos: ' + faltan.join(', ') };
  }
  return { compatible: true, mensaje: 'Espacio compatible' };
}

export function obtenerEspaciosCompatibles(actividad, espacios) {
  const lista = [];
  for (let i = 0; i < espacios.length; i++) {
    if (comprobarCompatibilidad(actividad, espacios[i]).compatible) {
      lista.push(espacios[i]);
    }
  }
  return lista;
}

export class EstrategiaMejorAjuste {
  ordenar(actividad, espacios) {
    const copia = espacios.slice();
    copia.sort(function (a, b) {
      const libresA = a.capacidad - actividad.asistentes;
      const libresB = b.capacidad - actividad.asistentes;
      if (libresA !== libresB) {
        return libresA - libresB;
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
  ordenar(actividad, espacios) {
    const copia = espacios.slice();
    copia.sort(function (a, b) {
      if (a.distancia !== b.distancia) {
        return a.distancia - b.distancia;
      }
      const libresA = a.capacidad - actividad.asistentes;
      const libresB = b.capacidad - actividad.asistentes;
      if (libresA !== libresB) {
        return libresA - libresB;
      }
      return a.id - b.id;
    });
    return copia;
  }
}

export function crearPropuesta(asignaciones, actividad, espacio) {
  const comprobacion = comprobarCompatibilidad(actividad, espacio);
  if (!comprobacion.compatible) {
    return { ok: false, mensaje: comprobacion.mensaje, asignacion: null };
  }
  for (let i = 0; i < asignaciones.length; i++) {
    const otra = asignaciones[i];
    if (otra.actividadId === actividad.id && (otra.estado === 'PROPUESTA' || otra.estado === 'CONFIRMADA')) {
      return { ok: false, mensaje: 'La actividad ya tiene una asignación activa', asignacion: null };
    }
  }
  let mayor = 0;
  for (let i = 0; i < asignaciones.length; i++) {
    if (asignaciones[i].id > mayor) {
      mayor = asignaciones[i].id;
    }
  }
  return {
    ok: true,
    mensaje: 'Propuesta creada',
    asignacion: {
      id: mayor + 1,
      actividadId: actividad.id,
      espacioId: espacio.id,
      franja: actividad.franja,
      estado: 'PROPUESTA'
    }
  };
}

class EstadoBase {
  constructor(contexto) {
    this.contexto = contexto;
  }

  confirmar() {
    return this.prohibido('confirmar');
  }

  realizar() {
    return this.prohibido('realizar');
  }

  cancelar() {
    return this.prohibido('cancelar');
  }

  prohibido(operacion) {
    return {
      ok: false,
      mensaje: 'No se puede ' + operacion + ' una asignación en estado ' + this.contexto.asignacion.estado
    };
  }
}

export class EstadoPropuesta extends EstadoBase {
  confirmar() {
    const espacio = this.contexto.buscarEspacio();
    if (!espacio) {
      return { ok: false, mensaje: 'Espacio no encontrado' };
    }
    if (espacio.franjasOcupadas.includes(this.contexto.asignacion.franja)) {
      return { ok: false, mensaje: 'Franja no disponible' };
    }
    this.contexto.asignacion.estado = 'CONFIRMADA';
    espacio.franjasOcupadas.push(this.contexto.asignacion.franja);
    return { ok: true, mensaje: 'Asignación confirmada' };
  }

  cancelar() {
    this.contexto.asignacion.estado = 'CANCELADA';
    return { ok: true, mensaje: 'Asignación cancelada' };
  }
}

export class EstadoConfirmada extends EstadoBase {
  realizar() {
    this.contexto.asignacion.estado = 'REALIZADA';
    return { ok: true, mensaje: 'Asignación realizada' };
  }

  cancelar() {
    const espacio = this.contexto.buscarEspacio();
    if (!espacio) {
      return { ok: false, mensaje: 'Espacio no encontrado' };
    }
    const posicion = espacio.franjasOcupadas.indexOf(this.contexto.asignacion.franja);
    if (posicion !== -1) {
      espacio.franjasOcupadas.splice(posicion, 1);
    }
    this.contexto.asignacion.estado = 'CANCELADA';
    return { ok: true, mensaje: 'Asignación cancelada' };
  }
}

export class EstadoRealizada extends EstadoBase {}

export class EstadoCancelada extends EstadoBase {}

export class ContextoAsignacion {
  constructor(asignacion, espacios) {
    this.asignacion = asignacion;
    this.espacios = espacios;
    this.estado = this.crearEstado(asignacion.estado);
  }

  crearEstado(nombre) {
    if (nombre === 'PROPUESTA') {
      return new EstadoPropuesta(this);
    }
    if (nombre === 'CONFIRMADA') {
      return new EstadoConfirmada(this);
    }
    if (nombre === 'REALIZADA') {
      return new EstadoRealizada(this);
    }
    return new EstadoCancelada(this);
  }

  buscarEspacio() {
    for (let i = 0; i < this.espacios.length; i++) {
      if (this.espacios[i].id === this.asignacion.espacioId) {
        return this.espacios[i];
      }
    }
    return null;
  }

  confirmar() {
    const resultado = this.estado.confirmar();
    if (resultado.ok) {
      this.estado = this.crearEstado(this.asignacion.estado);
    }
    return resultado;
  }

  realizar() {
    const resultado = this.estado.realizar();
    if (resultado.ok) {
      this.estado = this.crearEstado(this.asignacion.estado);
    }
    return resultado;
  }

  cancelar() {
    const resultado = this.estado.cancelar();
    if (resultado.ok) {
      this.estado = this.crearEstado(this.asignacion.estado);
    }
    return resultado;
  }
}

let asignaciones = [];
let espacios = [];
let candidatos = [];

function cargarDatos() {
  const guardado = localStorage.getItem(CLAVE);
  if (guardado) {
    const datos = JSON.parse(guardado);
    asignaciones = datos.asignaciones;
    espacios = datos.espacios;
  } else {
    asignaciones = structuredClone(ASIGNACIONES_INICIALES);
    espacios = structuredClone(ESPACIOS_INICIALES);
  }
}

function guardarDatos() {
  localStorage.setItem(CLAVE, JSON.stringify({ asignaciones: asignaciones, espacios: espacios }));
}

function buscarActividad(id) {
  for (let i = 0; i < ACTIVIDADES_INICIALES.length; i++) {
    if (ACTIVIDADES_INICIALES[i].id === id) {
      return ACTIVIDADES_INICIALES[i];
    }
  }
  return null;
}

function buscarAsignacion(id) {
  for (let i = 0; i < asignaciones.length; i++) {
    if (asignaciones[i].id === id) {
      return asignaciones[i];
    }
  }
  return null;
}

function mostrarMensaje(texto) {
  document.getElementById('mensaje').textContent = texto;
}

function rellenarActividades() {
  const select = document.getElementById('select-actividad');
  select.innerHTML = '';
  for (let i = 0; i < ACTIVIDADES_INICIALES.length; i++) {
    const opcion = document.createElement('option');
    opcion.value = ACTIVIDADES_INICIALES[i].id;
    opcion.textContent = ACTIVIDADES_INICIALES[i].nombre;
    select.appendChild(opcion);
  }
}

function pintarAsignaciones() {
  const lista = document.getElementById('lista-asignaciones');
  const select = document.getElementById('select-asignacion');
  lista.innerHTML = '';
  select.innerHTML = '';
  for (let i = 0; i < asignaciones.length; i++) {
    const asignacion = asignaciones[i];
    const actividad = buscarActividad(asignacion.actividadId);
    const espacio = espacios.filter(function (e) { return e.id === asignacion.espacioId; })[0];
    const fila = document.createElement('li');
    fila.textContent = (actividad ? actividad.nombre : '?') + ' · ' + (espacio ? espacio.nombre : '?') + ' · ' + asignacion.franja + ' · ' + asignacion.estado;
    lista.appendChild(fila);
    const opcion = document.createElement('option');
    opcion.value = asignacion.id;
    opcion.textContent = 'Asignación ' + asignacion.id + ' (' + asignacion.estado + ')';
    select.appendChild(opcion);
  }
}

function pintarResumen() {
  let propuestas = 0;
  let confirmadas = 0;
  let realizadas = 0;
  let canceladas = 0;
  for (let i = 0; i < asignaciones.length; i++) {
    if (asignaciones[i].estado === 'PROPUESTA') propuestas++;
    if (asignaciones[i].estado === 'CONFIRMADA') confirmadas++;
    if (asignaciones[i].estado === 'REALIZADA') realizadas++;
    if (asignaciones[i].estado === 'CANCELADA') canceladas++;
  }
  let ocupados = 0;
  for (let i = 0; i < espacios.length; i++) {
    if (espacios[i].franjasOcupadas.length > 0) {
      ocupados++;
    }
  }
  document.getElementById('resumen').textContent = 'Propuestas: ' + propuestas + ' · Confirmadas: ' + confirmadas + ' · Realizadas: ' + realizadas + ' · Canceladas: ' + canceladas + ' · Espacios ocupados: ' + ocupados;
}

function pintarBotones() {
  const id = Number(document.getElementById('select-asignacion').value);
  const asignacion = buscarAsignacion(id);
  const confirmar = document.getElementById('btn-confirmar');
  const realizar = document.getElementById('btn-realizar');
  const cancelar = document.getElementById('btn-cancelar');
  confirmar.disabled = true;
  realizar.disabled = true;
  cancelar.disabled = true;
  if (!asignacion) {
    return;
  }
  if (asignacion.estado === 'PROPUESTA') {
    confirmar.disabled = false;
    cancelar.disabled = false;
  }
  if (asignacion.estado === 'CONFIRMADA') {
    realizar.disabled = false;
    cancelar.disabled = false;
  }
}

function buscarEspacios() {
  const actividad = buscarActividad(Number(document.getElementById('select-actividad').value));
  const estrategia = document.getElementById('select-estrategia').value;
  const compatibles = obtenerEspaciosCompatibles(actividad, espacios);
  let ordenados;
  if (estrategia === 'distancia') {
    ordenados = new EstrategiaMenorDistancia().ordenar(actividad, compatibles);
  } else {
    ordenados = new EstrategiaMejorAjuste().ordenar(actividad, compatibles);
  }
  candidatos = ordenados;
  const select = document.getElementById('select-espacios');
  select.innerHTML = '';
  for (let i = 0; i < candidatos.length; i++) {
    const opcion = document.createElement('option');
    opcion.value = candidatos[i].id;
    opcion.textContent = candidatos[i].nombre;
    select.appendChild(opcion);
  }
  if (select.options.length > 0) {
    select.selectedIndex = 0;
  }
  if (candidatos.length === 0) {
    mostrarMensaje('No hay espacios compatibles');
  } else {
    mostrarMensaje('Espacios compatibles encontrados: ' + candidatos.length);
  }
}

function crearPropuestaDesdeInterfaz() {
  const actividad = buscarActividad(Number(document.getElementById('select-actividad').value));
  const espacioId = Number(document.getElementById('select-espacios').value);
  let espacio = null;
  for (let i = 0; i < espacios.length; i++) {
    if (espacios[i].id === espacioId) {
      espacio = espacios[i];
    }
  }
  if (!espacio) {
    mostrarMensaje('No hay espacios compatibles');
    return;
  }
  const resultado = crearPropuesta(asignaciones, actividad, espacio);
  mostrarMensaje(resultado.mensaje);
  if (resultado.ok) {
    asignaciones.push(resultado.asignacion);
    guardarDatos();
    pintarAsignaciones();
    pintarResumen();
    pintarBotones();
  }
}

function operar(operacion) {
  const id = Number(document.getElementById('select-asignacion').value);
  const asignacion = buscarAsignacion(id);
  if (!asignacion) {
    return;
  }
  const contexto = new ContextoAsignacion(asignacion, espacios);
  let resultado;
  if (operacion === 'confirmar') {
    resultado = contexto.confirmar();
  } else if (operacion === 'realizar') {
    resultado = contexto.realizar();
  } else {
    resultado = contexto.cancelar();
  }
  mostrarMensaje(resultado.mensaje);
  if (resultado.ok) {
    guardarDatos();
    pintarAsignaciones();
    pintarResumen();
    pintarBotones();
  }
}

function restablecer() {
  localStorage.removeItem(CLAVE);
  asignaciones = structuredClone(ASIGNACIONES_INICIALES);
  espacios = structuredClone(ESPACIOS_INICIALES);
  candidatos = [];
  document.getElementById('select-espacios').innerHTML = '';
  rellenarActividades();
  pintarAsignaciones();
  pintarResumen();
  pintarBotones();
  mostrarMensaje('Datos restablecidos');
}

function iniciar() {
  cargarDatos();
  rellenarActividades();
  pintarAsignaciones();
  pintarResumen();
  pintarBotones();
  document.getElementById('select-espacios').innerHTML = '';
  document.getElementById('btn-buscar').addEventListener('click', buscarEspacios);
  document.getElementById('btn-crear').addEventListener('click', crearPropuestaDesdeInterfaz);
  document.getElementById('btn-confirmar').addEventListener('click', function () { operar('confirmar'); });
  document.getElementById('btn-realizar').addEventListener('click', function () { operar('realizar'); });
  document.getElementById('btn-cancelar').addEventListener('click', function () { operar('cancelar'); });
  document.getElementById('btn-restablecer').addEventListener('click', restablecer);
  document.getElementById('select-asignacion').addEventListener('change', pintarBotones);
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', iniciar);
}
