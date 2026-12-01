'use strict';

/* =====================================================================
 *  GESTIÓN DE EXPEDICIONES — DWEC
 *  ---------------------------------------------------------------------
 *  1. Datos iniciales
 *  2. Funciones obligatorias (puras: sin DOM ni localStorage)
 *  3. Utilidades
 *  4. Singleton + Observer + persistencia  → AlmacenExpediciones
 *  5. Strategy                             → filtros del listado
 *  6. Estadísticas                         → promedios por estado
 *  7. Command                              → acciones con Deshacer
 *  8. Facade                               → DOMFacade
 *  9. Controlador (integración con la interfaz)
 * ===================================================================== */

/* =====================================================================
 * 1. DATOS INICIALES
 * ===================================================================== */
const expedicionesIniciales = [
  {
    id: 1, destino: "Bilbao", capacidadMaxima: 20, consumoBase: 8,
    paquetes: [
      { codigo: "P01", peso: 6, urgente: true },
      { codigo: "P02", peso: 9, urgente: false }
    ],
    estado: "preparando"
  },
  {
    id: 2, destino: "Zaragoza", capacidadMaxima: 30, consumoBase: 11,
    paquetes: [], estado: "preparando"
  },
  {
    id: 3, destino: "Madrid", capacidadMaxima: 25, consumoBase: 10,
    paquetes: [
      { codigo: "P03", peso: 4, urgente: false },
      { codigo: "P04", peso: 7, urgente: true }
    ],
    estado: "en ruta"
  }
];

const CLAVE_STORAGE = "expediciones";
const ESTADOS = ["preparando", "en ruta", "entregada"];

/* =====================================================================
 * 2. FUNCIONES OBLIGATORIAS
 *    Solo usan sus parámetros, no los modifican, no tocan el DOM
 *    ni localStorage. Firmas y retornos exactamente como pide el examen.
 * ===================================================================== */

/** 3.1 — Suma de pesos. Array vacío → 0. */
function calcularPesoTotal(paquetes) {
  if (!Array.isArray(paquetes)) return 0;
  return paquetes.reduce((total, paquete) => total + Number(paquete.peso), 0);
}

/** 3.2 — Valida y devuelve { creada, mensaje, expedicion }. No modifica el array. */
function crearExpedicion(expediciones, destino, capacidadMaxima, consumoBase) {
  const destinoLimpio = typeof destino === "string" ? destino.trim() : "";

  if (destinoLimpio === "") {
    return { creada: false, mensaje: "El destino es obligatorio", expedicion: null };
  }
  if (!(capacidadMaxima > 0)) { // también rechaza NaN, null o undefined
    return { creada: false, mensaje: "La capacidad debe ser mayor que cero", expedicion: null };
  }
  if (!(consumoBase > 0)) {
    return { creada: false, mensaje: "El consumo base debe ser mayor que cero", expedicion: null };
  }

  const lista = Array.isArray(expediciones) ? expediciones : [];
  const mayorId = lista.reduce((max, e) => Math.max(max, Number(e.id) || 0), 0);

  return {
    creada: true,
    mensaje: "Expedición creada correctamente",
    expedicion: {
      id: mayorId + 1,
      destino: destinoLimpio,
      capacidadMaxima: capacidadMaxima,
      consumoBase: consumoBase,
      paquetes: [],
      estado: "preparando"
    }
  };
}

/** 3.3 — Solo valida (no añade). Devuelve { valido, mensaje }. */
function validarPaquete(expedicion, nuevoPaquete) {
  const error = (mensaje) => ({ valido: false, mensaje });
  const paquetes = Array.isArray(expedicion.paquetes) ? expedicion.paquetes : [];
  const codigo = typeof nuevoPaquete.codigo === "string" ? nuevoPaquete.codigo.trim() : "";
  const peso = nuevoPaquete.peso;

  if (expedicion.estado !== "preparando") {
    return error("Solo se pueden añadir paquetes a una expedición en preparación");
  }
  if (codigo === "") {
    return error("El código es obligatorio");
  }
  if (!(peso > 0)) {
    return error("El peso debe ser mayor que cero");
  }

  const codigoNormalizado = codigo.toLowerCase();
  const repetido = paquetes.some(
    (p) => String(p.codigo).trim().toLowerCase() === codigoNormalizado
  );
  if (repetido) {
    return error("El código ya existe");
  }

  if (calcularPesoTotal(paquetes) + Number(peso) > expedicion.capacidadMaxima) {
    return error("Se supera la capacidad máxima");
  }

  return { valido: true, mensaje: "Paquete válido" };
}

/** 3.4 — Coste redondeado a dos decimales (número). */
function calcularCoste(expedicion) {
  const paquetes = Array.isArray(expedicion.paquetes) ? expedicion.paquetes : [];
  const pesoTotal = calcularPesoTotal(paquetes);
  const urgentes = paquetes.filter((p) => p.urgente === true).length;

  let coste = expedicion.consumoBase * 2 + pesoTotal * 0.5 + urgentes * 3;

  // Comparación en enteros para evitar errores de coma flotante:
  // peso > 80 % de capacidad  ⇔  peso * 100 > capacidad * 80
  if (pesoTotal * 100 > expedicion.capacidadMaxima * 80) {
    coste += (coste * 15) / 100;
  }

  return redondear2(coste);
}

/** 3.5 — Calcula el siguiente estado sin modificar el objeto. */
function obtenerSiguienteEstado(expedicion) {
  const tienePaquetes = Array.isArray(expedicion.paquetes) && expedicion.paquetes.length > 0;

  switch (expedicion.estado) {
    case "preparando":
      return tienePaquetes
        ? { cambiado: true, nuevoEstado: "en ruta", mensaje: "La expedición está en ruta" }
        : { cambiado: false, nuevoEstado: "preparando", mensaje: "No se puede iniciar una expedición vacía" };
    case "en ruta":
      return { cambiado: true, nuevoEstado: "entregada", mensaje: "La expedición ha sido entregada" };
    case "entregada":
      return { cambiado: false, nuevoEstado: "entregada", mensaje: "La expedición ya está entregada" };
    default:
      return { cambiado: false, nuevoEstado: expedicion.estado, mensaje: "Estado desconocido" };
  }
}

/** 3.6 — Resumen con los cinco datos. */
function generarResumen(expedicion) {
  const paquetes = Array.isArray(expedicion.paquetes) ? expedicion.paquetes : [];

  if (paquetes.length === 0) {
    return { totalPaquetes: 0, pesoTotal: 0, paquetesUrgentes: 0, paqueteMasPesado: null, porcentajeOcupacion: 0 };
  }

  const pesoTotal = calcularPesoTotal(paquetes);
  // ">" estricto: en caso de empate se queda el primero
  const masPesado = paquetes.reduce((max, p) => (p.peso > max.peso ? p : max), paquetes[0]);
  const porcentaje = expedicion.capacidadMaxima > 0
    ? redondear2((pesoTotal / expedicion.capacidadMaxima) * 100)
    : 0;

  return {
    totalPaquetes: paquetes.length,
    pesoTotal: pesoTotal,
    paquetesUrgentes: paquetes.filter((p) => p.urgente === true).length,
    paqueteMasPesado: masPesado.codigo,
    porcentajeOcupacion: porcentaje
  };
}

/* =====================================================================
 * 3. UTILIDADES
 * ===================================================================== */
function redondear2(numero) {
  return Math.round((numero + Number.EPSILON) * 100) / 100;
}

/** Copia profunda: evita compartir referencias con expedicionesIniciales. */
function copiar(datos) {
  return typeof structuredClone === "function"
    ? structuredClone(datos)
    : JSON.parse(JSON.stringify(datos));
}

/** "  En RUTA " → "en ruta" (sin tildes, minúsculas, espacios limpios). */
function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function formatearEuros(numero) {
  return `${Number(numero).toFixed(2).replace(".", ",")} €`;
}

function formatearNumero(numero) {
  return String(redondear2(numero)).replace(".", ",");
}

/* =====================================================================
 * 4. SINGLETON + OBSERVER + PERSISTENCIA
 *    Variable global obligatoria: `expediciones`.
 *    AlmacenExpediciones es la única pieza que la cambia y la guarda.
 * ===================================================================== */
let expediciones = cargarExpedicionesGuardadas();

function cargarExpedicionesGuardadas() {
  try {
    const json = typeof localStorage !== "undefined" ? localStorage.getItem(CLAVE_STORAGE) : null;
    if (json) {
      const datos = JSON.parse(json);
      if (Array.isArray(datos)) return datos;
    }
  } catch (e) {
    console.warn("Datos guardados no válidos; se usan los iniciales.", e);
  }
  return copiar(expedicionesIniciales);
}

class AlmacenExpediciones {
  static #instancia = null;
  static #creando = false;
  #suscriptores = new Set();

  constructor() {
    if (!AlmacenExpediciones.#creando) {
      throw new Error("AlmacenExpediciones es un Singleton: usa AlmacenExpediciones.getInstance()");
    }
  }

  static getInstance() {
    if (!AlmacenExpediciones.#instancia) {
      AlmacenExpediciones.#creando = true;
      AlmacenExpediciones.#instancia = new AlmacenExpediciones();
      AlmacenExpediciones.#creando = false;
    }
    return AlmacenExpediciones.#instancia;
  }

  /* ---- Observer ---- */
  suscribir(fn) {
    this.#suscriptores.add(fn);
    return () => this.#suscriptores.delete(fn);
  }

  #notificar(accion) {
    this.#suscriptores.forEach((fn) => fn({ accion, expediciones: this.todas() }));
  }

  /* ---- Lectura ---- */
  todas() { return [...expediciones]; }
  buscar(id) { return expediciones.find((e) => e.id === id) ?? null; }

  /* ---- Escritura (cada cambio guarda y avisa) ---- */
  agregarExpedicion(expedicion) {
    expediciones = [...expediciones, expedicion];
    this.#confirmar("crear");
  }

  eliminarExpedicion(id) {
    expediciones = expediciones.filter((e) => e.id !== id);
    this.#confirmar("eliminar");
  }

  agregarPaquete(id, paquete) {
    expediciones = expediciones.map((e) =>
      e.id === id ? { ...e, paquetes: [...e.paquetes, paquete] } : e);
    this.#confirmar("paquete");
  }

  quitarPaquete(id, codigo) {
    expediciones = expediciones.map((e) =>
      e.id === id ? { ...e, paquetes: e.paquetes.filter((p) => p.codigo !== codigo) } : e);
    this.#confirmar("paquete");
  }

  cambiarEstado(id, estado) {
    expediciones = expediciones.map((e) => (e.id === id ? { ...e, estado } : e));
    this.#confirmar("estado");
  }

  /** Borra lo guardado y recupera una copia independiente de los iniciales. */
  restablecer() {
    const anterior = this.todas();
    try { localStorage.removeItem(CLAVE_STORAGE); } catch { /* sin acceso */ }
    expediciones = copiar(expedicionesIniciales);
    this.#notificar("restablecer");
    return anterior;
  }

  /** Solo para deshacer un restablecimiento. */
  reemplazar(lista) {
    expediciones = copiar(lista);
    this.#confirmar("reemplazar");
  }

  #confirmar(accion) {
    this.#guardar();
    this.#notificar(accion);
  }

  #guardar() {
    try {
      localStorage.setItem(CLAVE_STORAGE, JSON.stringify(expediciones));
    } catch (e) {
      console.error("No se pudo guardar en localStorage", e);
    }
  }
}

/* =====================================================================
 * 5. STRATEGY — filtros del listado (por destino, por estado o ambos)
 * ===================================================================== */
const EstrategiasFiltro = Object.freeze({
  destino: { etiqueta: "destino", coincide: (e, q) => normalizar(e.destino).includes(q) },
  estado: { etiqueta: "estado", coincide: (e, q) => normalizar(e.estado).includes(q) },
  todos: {
    etiqueta: "destino o estado",
    coincide: (e, q) => EstrategiasFiltro.destino.coincide(e, q) || EstrategiasFiltro.estado.coincide(e, q)
  }
});

class FiltroExpediciones {
  #estrategia = EstrategiasFiltro.todos;

  usar(clave) { this.#estrategia = EstrategiasFiltro[clave] ?? EstrategiasFiltro.todos; }
  get etiqueta() { return this.#estrategia.etiqueta; }

  aplicar(lista, texto) {
    const q = normalizar(texto);
    return q ? lista.filter((e) => this.#estrategia.coincide(e, q)) : lista;
  }
}

/* =====================================================================
 * 6. ESTADÍSTICAS — promedios agrupados por estado
 * ===================================================================== */
function calcularPromediosPorEstado(lista) {
  const grupos = lista.reduce((acc, e) => {
    (acc[e.estado] ??= []).push(e);
    return acc;
  }, {});

  const resumir = (nombre, grupo) => {
    const n = grupo.length;
    const suma = (fn) => grupo.reduce((s, e) => s + fn(e), 0);
    return {
      estado: nombre,
      cantidad: n,
      pesoMedio: n ? redondear2(suma((e) => calcularPesoTotal(e.paquetes)) / n) : 0,
      ocupacionMedia: n ? redondear2(suma((e) => generarResumen(e).porcentajeOcupacion) / n) : 0,
      costeMedio: n ? redondear2(suma((e) => calcularCoste(e)) / n) : 0
    };
  };

  return {
    porEstado: ESTADOS.filter((estado) => grupos[estado]).map((estado) => resumir(estado, grupos[estado])),
    total: lista.length ? resumir("Todas", lista) : null
  };
}

/* =====================================================================
 * 7. COMMAND — cada acción que cambia datos se puede deshacer
 * ===================================================================== */
class CrearExpedicionComando {
  constructor(almacen, { destino, capacidadMaxima, consumoBase }) {
    this.almacen = almacen;
    this.datos = { destino, capacidadMaxima, consumoBase };
  }
  ejecutar() {
    const { destino, capacidadMaxima, consumoBase } = this.datos;
    this.resultado = crearExpedicion(this.almacen.todas(), destino, capacidadMaxima, consumoBase);
    if (this.resultado.creada) this.almacen.agregarExpedicion(this.resultado.expedicion);
    return this.resultado.creada;
  }
  deshacer() { this.almacen.eliminarExpedicion(this.resultado.expedicion.id); }
  get mensaje() { return this.resultado.mensaje; }
}

class AnadirPaqueteComando {
  constructor(almacen, idExpedicion, paquete) {
    this.almacen = almacen;
    this.id = idExpedicion;
    this.paquete = paquete;
  }
  ejecutar() {
    const expedicion = this.almacen.buscar(this.id);
    if (!expedicion) {
      this.resultado = { valido: false, mensaje: "Selecciona una expedición" };
      return false;
    }
    this.resultado = validarPaquete(expedicion, this.paquete);
    if (this.resultado.valido) {
      this.guardado = { ...this.paquete, codigo: this.paquete.codigo.trim() };
      this.almacen.agregarPaquete(this.id, this.guardado);
    }
    return this.resultado.valido;
  }
  deshacer() { this.almacen.quitarPaquete(this.id, this.guardado.codigo); }
  get mensaje() {
    return this.resultado.valido ? `Paquete ${this.guardado.codigo} añadido` : this.resultado.mensaje;
  }
}

class AvanzarEstadoComando {
  constructor(almacen, idExpedicion) {
    this.almacen = almacen;
    this.id = idExpedicion;
  }
  ejecutar() {
    const expedicion = this.almacen.buscar(this.id);
    if (!expedicion) {
      this.resultado = { cambiado: false, mensaje: "Selecciona una expedición" };
      return false;
    }
    this.estadoAnterior = expedicion.estado;
    this.resultado = obtenerSiguienteEstado(expedicion);
    if (this.resultado.cambiado) this.almacen.cambiarEstado(this.id, this.resultado.nuevoEstado);
    return this.resultado.cambiado;
  }
  deshacer() { this.almacen.cambiarEstado(this.id, this.estadoAnterior); }
  get mensaje() { return this.resultado.mensaje; }
}

class RestablecerComando {
  constructor(almacen) { this.almacen = almacen; }
  ejecutar() { this.anterior = this.almacen.restablecer(); return true; }
  deshacer() { this.almacen.reemplazar(this.anterior); }
  get mensaje() { return "Datos restablecidos"; }
}

/** Invocador: solo apila los comandos que han cambiado algo. */
class HistorialComandos {
  #pila = [];
  #alCambiar;

  constructor(alCambiar = () => {}) { this.#alCambiar = alCambiar; }

  ejecutar(comando) {
    const exito = comando.ejecutar();
    if (exito) this.#pila.push(comando);
    this.#alCambiar(this.puedeDeshacer);
    return { exito, mensaje: comando.mensaje };
  }

  deshacer() {
    const comando = this.#pila.pop();
    if (comando) comando.deshacer();
    this.#alCambiar(this.puedeDeshacer);
    return Boolean(comando);
  }

  get puedeDeshacer() { return this.#pila.length > 0; }
}

/* =====================================================================
 * 8. FACADE — único punto de acceso al DOM
 * ===================================================================== */
class DOMFacade {
  #e = {};

  constructor() {
    [
      "form-expedicion", "destino", "capacidad", "consumo", "btn-crear-expedicion",
      "selector-expedicion", "detalle-expedicion", "lista-paquetes", "sin-paquetes",
      "form-paquete", "codigo", "peso", "urgente", "btn-anadir-paquete",
      "btn-calcular-coste", "btn-avanzar-estado", "btn-generar-resumen",
      "btn-restablecer", "btn-deshacer",
      "mensaje", "resultado-coste", "resultado-resumen",
      "filtro-texto", "filtro-criterio", "cuerpo-listado", "sin-resultados", "contador",
      "btn-promedios", "cuerpo-promedios", "pie-promedios", "hora-promedios"
    ].forEach((id) => {
      const nodo = document.getElementById(id);
      if (!nodo) throw new Error(`DOMFacade: falta #${id} en el HTML`);
      this.#e[id] = nodo;
    });
  }

  #nodo(etiqueta, texto, clase) {
    const n = document.createElement(etiqueta);
    if (texto !== undefined) n.textContent = texto;
    if (clase) n.className = clase;
    return n;
  }

  /* ---- Formulario de expedición ---- */
  leerNuevaExpedicion() {
    const num = (id) => (this.#e[id].value.trim() === "" ? NaN : Number(this.#e[id].value));
    return {
      destino: this.#e.destino.value,
      capacidadMaxima: num("capacidad"),
      consumoBase: num("consumo")
    };
  }
  limpiarFormExpedicion() { this.#e["form-expedicion"].reset(); }

  /* ---- Selector ---- */
  pintarSelector(lista, idSeleccionado) {
    const sel = this.#e["selector-expedicion"];
    const opciones = lista.map((e) => new Option(`${e.destino} - ${e.estado}`, String(e.id)));
    if (lista.length === 0) opciones.push(new Option("No hay expediciones", ""));
    sel.replaceChildren(...opciones);
    if (idSeleccionado !== null) sel.value = String(idSeleccionado);
  }
  idSeleccionado() {
    const v = this.#e["selector-expedicion"].value;
    return v === "" ? null : Number(v);
  }

  /* ---- Detalle y paquetes ---- */
  pintarDetalle(exp) {
    const dl = this.#e["detalle-expedicion"];
    if (!exp) { dl.replaceChildren(); return; }
    const datos = [
      ["Destino", exp.destino],
      ["Estado", exp.estado],
      ["Capacidad máxima", `${exp.capacidadMaxima} kg`],
      ["Consumo base", String(exp.consumoBase)],
      ["Peso cargado", `${formatearNumero(calcularPesoTotal(exp.paquetes))} kg`]
    ];
    dl.replaceChildren(...datos.flatMap(([k, v]) => [this.#nodo("dt", k), this.#nodo("dd", v)]));
    dl.dataset.estado = exp.estado;
  }

  pintarPaquetes(paquetes) {
    const items = paquetes.map((p) => {
      const li = this.#nodo("li", `${p.codigo} · ${formatearNumero(p.peso)} kg`);
      if (p.urgente) li.append(" ", this.#nodo("span", "Urgente", "etiqueta etiqueta--urgente"));
      return li;
    });
    this.#e["lista-paquetes"].replaceChildren(...items);
    this.#e["sin-paquetes"].hidden = paquetes.length > 0;
  }

  /* ---- Formulario de paquete ---- */
  leerPaquete() {
    const peso = this.#e.peso.value.trim();
    return {
      codigo: this.#e.codigo.value,
      peso: peso === "" ? NaN : Number(peso),
      urgente: this.#e.urgente.checked
    };
  }
  limpiarFormPaquete() { this.#e["form-paquete"].reset(); this.#e.codigo.focus(); }
  habilitarAnadirPaquete(activo) { this.#e["btn-anadir-paquete"].disabled = !activo; }
  habilitarAccionesExpedicion(activo) {
    ["btn-calcular-coste", "btn-avanzar-estado", "btn-generar-resumen"]
      .forEach((id) => { this.#e[id].disabled = !activo; });
  }
  habilitarDeshacer(activo) { this.#e["btn-deshacer"].disabled = !activo; }

  /* ---- Mensajes y resultados ---- */
  mostrarMensaje(texto, tipo = "info") {
    const m = this.#e.mensaje;
    m.textContent = texto;
    m.className = `mensaje mensaje--${tipo}`;
    m.hidden = false;
  }

  mostrarCoste(coste) {
    this.#e["resultado-coste"].textContent = `Coste de la expedición: ${formatearEuros(coste)}`;
  }

  mostrarResumen(r) {
    const filas = [
      ["Total de paquetes", String(r.totalPaquetes)],
      ["Peso total", `${formatearNumero(r.pesoTotal)} kg`],
      ["Paquetes urgentes", String(r.paquetesUrgentes)],
      ["Paquete más pesado", r.paqueteMasPesado ?? "—"],
      ["Ocupación", `${formatearNumero(r.porcentajeOcupacion)} %`]
    ];
    this.#e["resultado-resumen"].replaceChildren(
      ...filas.flatMap(([k, v]) => [this.#nodo("dt", k), this.#nodo("dd", v)])
    );
  }

  limpiarResultados() {
    this.#e["resultado-coste"].textContent = "";
    this.#e["resultado-resumen"].replaceChildren();
  }

  /* ---- Listado filtrable ---- */
  leerFiltro() {
    return { texto: this.#e["filtro-texto"].value, criterio: this.#e["filtro-criterio"].value };
  }

  pintarListado(lista, { total, texto, etiqueta, idSeleccionado }) {
    const filas = lista.map((e) => {
      const tr = document.createElement("tr");
      tr.dataset.id = String(e.id);
      if (e.id === idSeleccionado) tr.className = "seleccionada";
      const resumen = generarResumen(e);
      const celdaDestino = document.createElement("th");
      celdaDestino.scope = "row";
      const enlace = this.#nodo("button", e.destino, "enlace");
      enlace.type = "button";
      celdaDestino.append(enlace);
      tr.append(
        celdaDestino,
        this.#nodo("td", e.estado),
        this.#nodo("td", String(resumen.totalPaquetes), "num"),
        this.#nodo("td", `${formatearNumero(resumen.porcentajeOcupacion)} %`, "num"),
        this.#nodo("td", formatearEuros(calcularCoste(e)), "num")
      );
      return tr;
    });
    this.#e["cuerpo-listado"].replaceChildren(...filas);

    const hayFiltro = normalizar(texto) !== "";
    this.#e.contador.textContent = hayFiltro ? `${lista.length}/${total}` : String(total);

    const aviso = this.#e["sin-resultados"];
    let mensaje = "";
    if (total === 0) mensaje = "No hay expediciones.";
    else if (lista.length === 0) mensaje = `Ninguna expedición coincide por ${etiqueta} con «${texto.trim()}».`;
    aviso.textContent = mensaje;
    aviso.hidden = mensaje === "";
  }

  /* ---- Promedios ---- */
  pintarPromedios({ porEstado, total }) {
    const fila = (r) => {
      const tr = document.createElement("tr");
      const th = this.#nodo("th", r.estado);
      th.scope = "row";
      tr.append(
        th,
        this.#nodo("td", String(r.cantidad), "num"),
        this.#nodo("td", `${formatearNumero(r.pesoMedio)} kg`, "num"),
        this.#nodo("td", `${formatearNumero(r.ocupacionMedia)} %`, "num"),
        this.#nodo("td", formatearEuros(r.costeMedio), "num")
      );
      return tr;
    };

    if (!total) {
      const tr = document.createElement("tr");
      const td = this.#nodo("td", "Sin datos para calcular promedios.");
      td.colSpan = 5;
      tr.append(td);
      this.#e["cuerpo-promedios"].replaceChildren(tr);
      this.#e["pie-promedios"].replaceChildren();
    } else {
      this.#e["cuerpo-promedios"].replaceChildren(...porEstado.map(fila));
      this.#e["pie-promedios"].replaceChildren(fila(total));
    }
    const ahora = new Date();
    this.#e["hora-promedios"].dateTime = ahora.toISOString();
    this.#e["hora-promedios"].textContent = ahora.toLocaleTimeString("es-ES");
  }

  /* ---- Eventos (todos de tipo click, salvo búsqueda y selector) ---- */
  onClick(id, fn) { this.#e[id].addEventListener("click", fn); }
  onCambioSeleccion(fn) { this.#e["selector-expedicion"].addEventListener("change", fn); }
  onFiltrar(fn) {
    this.#e["filtro-texto"].addEventListener("input", fn);
    this.#e["filtro-criterio"].addEventListener("change", fn);
  }
  onElegirEnListado(fn) {
    this.#e["cuerpo-listado"].addEventListener("click", (ev) => {
      const tr = ev.target.closest("tr[data-id]");
      if (tr) fn(Number(tr.dataset.id));
    });
  }
  /** Evita que Enter recargue la página en los formularios. */
  bloquearEnvios() {
    ["form-expedicion", "form-paquete"].forEach((id) =>
      this.#e[id].addEventListener("submit", (ev) => ev.preventDefault()));
  }
}

/* =====================================================================
 * 9. CONTROLADOR — integración con la interfaz
 * ===================================================================== */
function iniciarAplicacion() {
  const almacen = AlmacenExpediciones.getInstance();          // Singleton
  const dom = new DOMFacade();                                // Facade
  const filtro = new FiltroExpediciones();                    // Strategy
  const historial = new HistorialComandos((p) => dom.habilitarDeshacer(p)); // Command

  let idActual = almacen.todas()[0]?.id ?? null;

  const expedicionActual = () => (idActual === null ? null : almacen.buscar(idActual));

  /* ---- Vistas ---- */
  function actualizarPantalla() {
    if (idActual !== null && !almacen.buscar(idActual)) idActual = almacen.todas()[0]?.id ?? null;
    const exp = expedicionActual();

    dom.pintarSelector(almacen.todas(), idActual);
    dom.pintarDetalle(exp);
    dom.pintarPaquetes(exp ? exp.paquetes : []);
    dom.habilitarAnadirPaquete(Boolean(exp) && exp.estado === "preparando");
    dom.habilitarAccionesExpedicion(Boolean(exp));
    actualizarListado();
  }

  function actualizarListado() {
    const { texto, criterio } = dom.leerFiltro();
    filtro.usar(criterio);
    dom.pintarListado(filtro.aplicar(almacen.todas(), texto), {
      total: almacen.todas().length, texto, etiqueta: filtro.etiqueta, idSeleccionado: idActual
    });
  }

  const actualizarPromedios = () => dom.pintarPromedios(calcularPromediosPorEstado(almacen.todas()));

  /* ---- Observer: cada cambio de datos repinta la pantalla ---- */
  almacen.suscribir(actualizarPantalla);
  almacen.suscribir(() => dom.limpiarResultados());

  /* ---- Acciones ---- */
  function ejecutar(comando) {
    const { exito, mensaje } = historial.ejecutar(comando);
    dom.mostrarMensaje(mensaje, exito ? "ok" : "error");
    return exito;
  }

  dom.bloquearEnvios();

  dom.onClick("btn-crear-expedicion", () => {
    const comando = new CrearExpedicionComando(almacen, dom.leerNuevaExpedicion());
    if (ejecutar(comando)) {
      idActual = comando.resultado.expedicion.id;
      dom.limpiarFormExpedicion();
      actualizarPantalla();
    }
  });

  dom.onCambioSeleccion(() => {
    idActual = dom.idSeleccionado();
    dom.limpiarResultados();
    actualizarPantalla();
  });

  dom.onElegirEnListado((id) => {
    idActual = id;
    dom.limpiarResultados();
    actualizarPantalla();
  });

  dom.onClick("btn-anadir-paquete", () => {
    if (ejecutar(new AnadirPaqueteComando(almacen, idActual, dom.leerPaquete()))) {
      dom.limpiarFormPaquete();
    }
  });

  dom.onClick("btn-calcular-coste", () => {
    const exp = expedicionActual();
    if (exp) dom.mostrarCoste(calcularCoste(exp));
  });

  dom.onClick("btn-avanzar-estado", () => {
    ejecutar(new AvanzarEstadoComando(almacen, idActual));
  });

  dom.onClick("btn-generar-resumen", () => {
    const exp = expedicionActual();
    if (exp) dom.mostrarResumen(generarResumen(exp));
  });

  dom.onClick("btn-restablecer", () => {
    ejecutar(new RestablecerComando(almacen));
    idActual = almacen.todas()[0]?.id ?? null;
    actualizarPantalla();
  });

  dom.onClick("btn-deshacer", () => {
    if (historial.deshacer()) dom.mostrarMensaje("Última acción deshecha", "info");
  });

  dom.onFiltrar(actualizarListado);
  dom.onClick("btn-promedios", actualizarPromedios);

  /* ---- Arranque ---- */
  actualizarPantalla();
  actualizarPromedios(); // los promedios se generan al entrar
}

/* Solo se arranca la interfaz en el navegador; así los tests pueden
 * cargar este archivo y probar las funciones sin DOM. */
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", iniciarAplicacion);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    calcularPesoTotal, crearExpedicion, validarPaquete,
    calcularCoste, obtenerSiguienteEstado, generarResumen,
    calcularPromediosPorEstado, FiltroExpediciones, AlmacenExpediciones, expedicionesIniciales
  };
}
