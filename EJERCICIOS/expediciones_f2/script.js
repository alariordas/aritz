// =====================================================================
// 1. DATOS INICIALES
// =====================================================================
const expedicionesIniciales = [
  {
    id: 1,
    destino: "Bilbao",
    capacidadMaxima: 20,
    consumoBase: 8,
    paquetes: [
      { codigo: "P01", peso: 6, urgente: true },
      { codigo: "P02", peso: 9, urgente: false }
    ],
    estado: "preparando"
  },
  {
    id: 2,
    destino: "Zaragoza",
    capacidadMaxima: 30,
    consumoBase: 11,
    paquetes: [],
    estado: "preparando"
  },
  {
    id: 3,
    destino: "Madrid",
    capacidadMaxima: 25,
    consumoBase: 10,
    paquetes: [
      { codigo: "P03", peso: 4, urgente: false },
      { codigo: "P04", peso: 7, urgente: true }
    ],
    estado: "en ruta"
  }
];

const CLAVE_STORAGE = "expediciones";
const ESTADOS = ["preparando", "en ruta", "entregada"];

// =====================================================================
// 2. FUNCIONES OBLIGATORIAS (sin tocar DOM ni localStorage)
// =====================================================================

// Calcula el peso total sumando el peso de cada paquete
function calcularPesoTotal(paquetes) {
  if (!Array.isArray(paquetes)) {
    return 0;
  }

  let total = 0;
  for (let i = 0; i < paquetes.length; i++) {
    total = total + Number(paquetes[i].peso);
  }
  return total;
}

// Valida los datos y devuelve un objeto con el resultado
function crearExpedicion(expediciones, destino, capacidadMaxima, consumoBase) {
  let destinoLimpio = "";
  if (typeof destino === "string") {
    destinoLimpio = destino.trim();
  }

  if (destinoLimpio === "") {
    return { creada: false, mensaje: "El destino es obligatorio", expedicion: null };
  }
  if (!(capacidadMaxima > 0)) {
    return { creada: false, mensaje: "La capacidad debe ser mayor que cero", expedicion: null };
  }
  if (!(consumoBase > 0)) {
    return { creada: false, mensaje: "El consumo base debe ser mayor que cero", expedicion: null };
  }

  // Buscamos el id más alto para sumar 1
  let mayorId = 0;
  if (Array.isArray(expediciones)) {
    for (let i = 0; i < expediciones.length; i++) {
      const idActual = Number(expediciones[i].id) || 0;
      if (idActual > mayorId) {
        mayorId = idActual;
      }
    }
  }

  const nuevaExpedicion = {
    id: mayorId + 1,
    destino: destinoLimpio,
    capacidadMaxima: capacidadMaxima,
    consumoBase: consumoBase,
    paquetes: [],
    estado: "preparando"
  };

  return {
    creada: true,
    mensaje: "Expedición creada correctamente",
    expedicion: nuevaExpedicion
  };
}

// Comprueba si un paquete se puede añadir a la expedición
function validarPaquete(expedicion, nuevoPaquete) {
  if (expedicion.estado !== "preparando") {
    return { valido: false, mensaje: "Solo se pueden añadir paquetes a una expedición en preparación" };
  }

  let codigo = "";
  if (typeof nuevoPaquete.codigo === "string") {
    codigo = nuevoPaquete.codigo.trim();
  }

  if (codigo === "") {
    return { valido: false, mensaje: "El código es obligatorio" };
  }

  if (!(nuevoPaquete.peso > 0)) {
    return { valido: false, mensaje: "El peso debe ser mayor que cero" };
  }

  // Comprobamos que no haya otro paquete con el mismo código
  const paquetes = Array.isArray(expedicion.paquetes) ? expedicion.paquetes : [];
  for (let i = 0; i < paquetes.length; i++) {
    const codExistente = String(paquetes[i].codigo).trim().toLowerCase();
    if (codExistente === codigo.toLowerCase()) {
      return { valido: false, mensaje: "El código ya existe" };
    }
  }

  // Comprobamos que no se pase de peso
  const pesoActual = calcularPesoTotal(paquetes);
  if (pesoActual + Number(nuevoPaquete.peso) > expedicion.capacidadMaxima) {
    return { valido: false, mensaje: "Se supera la capacidad máxima" };
  }

  return { valido: true, mensaje: "Paquete válido" };
}

// Calcula el coste total de la expedición redondeado a 2 decimales
function calcularCoste(expedicion) {
  const paquetes = Array.isArray(expedicion.paquetes) ? expedicion.paquetes : [];
  const pesoTotal = calcularPesoTotal(paquetes);

  let urgentes = 0;
  for (let i = 0; i < paquetes.length; i++) {
    if (paquetes[i].urgente === true) {
      urgentes = urgentes + 1;
    }
  }

  let coste = expedicion.consumoBase * 2 + pesoTotal * 0.5 + urgentes * 3;

  // Si supera el 80% de ocupación, se suma un 15% extra
  if (pesoTotal * 100 > expedicion.capacidadMaxima * 80) {
    coste = coste + (coste * 15) / 100;
  }

  return redondear2(coste);
}

// Devuelve qué pasaría si avanzamos el estado de la expedición
function obtenerSiguienteEstado(expedicion) {
  const tienePaquetes = Array.isArray(expedicion.paquetes) && expedicion.paquetes.length > 0;

  if (expedicion.estado === "preparando") {
    if (tienePaquetes) {
      return { cambiado: true, nuevoEstado: "en ruta", mensaje: "La expedición está en ruta" };
    } else {
      return { cambiado: false, nuevoEstado: "preparando", mensaje: "No se puede iniciar una expedición vacía" };
    }
  } else if (expedicion.estado === "en ruta") {
    return { cambiado: true, nuevoEstado: "entregada", mensaje: "La expedición ha sido entregada" };
  } else if (expedicion.estado === "entregada") {
    return { cambiado: false, nuevoEstado: "entregada", mensaje: "La expedición ya está entregada" };
  } else {
    return { cambiado: false, nuevoEstado: expedicion.estado, mensaje: "Estado desconocido" };
  }
}

// Genera el resumen con los 5 datos pedidos
function generarResumen(expedicion) {
  const paquetes = Array.isArray(expedicion.paquetes) ? expedicion.paquetes : [];

  if (paquetes.length === 0) {
    return {
      totalPaquetes: 0,
      pesoTotal: 0,
      paquetesUrgentes: 0,
      paqueteMasPesado: null,
      porcentajeOcupacion: 0
    };
  }

  const pesoTotal = calcularPesoTotal(paquetes);
  let urgentes = 0;
  let masPesado = paquetes[0];

  for (let i = 0; i < paquetes.length; i++) {
    if (paquetes[i].urgente === true) {
      urgentes = urgentes + 1;
    }
    if (paquetes[i].peso > masPesado.peso) {
      masPesado = paquetes[i];
    }
  }

  let porcentaje = 0;
  if (expedicion.capacidadMaxima > 0) {
    porcentaje = redondear2((pesoTotal / expedicion.capacidadMaxima) * 100);
  }

  return {
    totalPaquetes: paquetes.length,
    pesoTotal: pesoTotal,
    paquetesUrgentes: urgentes,
    paqueteMasPesado: masPesado.codigo,
    porcentajeOcupacion: porcentaje
  };
}

// =====================================================================
// 3. FUNCIONES DE UTILIDAD
// =====================================================================
function redondear2(numero) {
  return Math.round((numero + Number.EPSILON) * 100) / 100;
}

function copiarDatos(datos) {
  return JSON.parse(JSON.stringify(datos));
}

function normalizarTexto(texto) {
  if (!texto) {
    return "";
  }
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function formatearEuros(numero) {
  return Number(numero).toFixed(2).replace(".", ",") + " €";
}

function formatearNumero(numero) {
  return String(redondear2(numero)).replace(".", ",");
}

// =====================================================================
// 4. SINGLETON + OBSERVER + LOCALSTORAGE (AlmacenExpediciones)
// =====================================================================
let expediciones = cargarExpedicionesGuardadas();

function cargarExpedicionesGuardadas() {
  try {
    if (typeof localStorage !== "undefined") {
      const guardado = localStorage.getItem(CLAVE_STORAGE);
      if (guardado) {
        const datos = JSON.parse(guardado);
        if (Array.isArray(datos)) {
          return datos;
        }
      }
    }
  } catch (error) {
    console.log("No se pudo leer localStorage, cargamos datos iniciales.");
  }
  return copiarDatos(expedicionesIniciales);
}

class AlmacenExpediciones {
  constructor() {
    if (AlmacenExpediciones.instancia) {
      return AlmacenExpediciones.instancia;
    }
    this.suscriptores = [];
    AlmacenExpediciones.instancia = this;
  }

  static getInstance() {
    if (!AlmacenExpediciones.instancia) {
      AlmacenExpediciones.instancia = new AlmacenExpediciones();
    }
    return AlmacenExpediciones.instancia;
  }

  // Patrón Observer: guarda funciones que se llamarán cuando cambien los datos
  suscribir(funcion) {
    this.suscriptores.push(funcion);
  }

  notificar() {
    for (let i = 0; i < this.suscriptores.length; i++) {
      this.suscriptores[i]();
    }
  }

  guardarEnStorage() {
    try {
      localStorage.setItem(CLAVE_STORAGE, JSON.stringify(expediciones));
    } catch (error) {
      console.log("Error al guardar en localStorage");
    }
  }

  todas() {
    return expediciones;
  }

  buscar(id) {
    for (let i = 0; i < expediciones.length; i++) {
      if (expediciones[i].id === id) {
        return expediciones[i];
      }
    }
    return null;
  }

  agregarExpedicion(nueva) {
    expediciones.push(nueva);
    this.guardarEnStorage();
    this.notificar();
  }

  eliminarExpedicion(id) {
    const nuevaLista = [];
    for (let i = 0; i < expediciones.length; i++) {
      if (expediciones[i].id !== id) {
        nuevaLista.push(expediciones[i]);
      }
    }
    expediciones = nuevaLista;
    this.guardarEnStorage();
    this.notificar();
  }

  agregarPaquete(id, paquete) {
    const exp = this.buscar(id);
    if (exp) {
      exp.paquetes.push(paquete);
      this.guardarEnStorage();
      this.notificar();
    }
  }

  quitarPaquete(id, codigo) {
    const exp = this.buscar(id);
    if (exp) {
      const filtrados = [];
      for (let i = 0; i < exp.paquetes.length; i++) {
        if (exp.paquetes[i].codigo !== codigo) {
          filtrados.push(exp.paquetes[i]);
        }
      }
      exp.paquetes = filtrados;
      this.guardarEnStorage();
      this.notificar();
    }
  }

  cambiarEstado(id, nuevoEstado) {
    const exp = this.buscar(id);
    if (exp) {
      exp.estado = nuevoEstado;
      this.guardarEnStorage();
      this.notificar();
    }
  }

  restablecer() {
    const copiaAnterior = copiarDatos(expediciones);
    try {
      localStorage.removeItem(CLAVE_STORAGE);
    } catch (error) {
      // Ignoramos si no hay localStorage
    }
    expediciones = copiarDatos(expedicionesIniciales);
    this.notificar();
    return copiaAnterior;
  }

  reemplazar(listaAnterior) {
    expediciones = copiarDatos(listaAnterior);
    this.guardarEnStorage();
    this.notificar();
  }
}

// =====================================================================
// 5. STRATEGY (Filtros del listado)
// =====================================================================
class FiltroExpediciones {
  constructor() {
    this.criterio = "todos";
    this.etiqueta = "destino o estado";
  }

  usar(criterio) {
    this.criterio = criterio;
    if (criterio === "destino") {
      this.etiqueta = "destino";
    } else if (criterio === "estado") {
      this.etiqueta = "estado";
    } else {
      this.criterio = "todos";
      this.etiqueta = "destino o estado";
    }
  }

  aplicar(lista, texto) {
    const busqueda = normalizarTexto(texto);
    if (busqueda === "") {
      return lista;
    }

    const resultado = [];
    for (let i = 0; i < lista.length; i++) {
      const exp = lista[i];
      const coincideDestino = normalizarTexto(exp.destino).includes(busqueda);
      const coincideEstado = normalizarTexto(exp.estado).includes(busqueda);

      if (this.criterio === "destino" && coincideDestino) {
        resultado.push(exp);
      } else if (this.criterio === "estado" && coincideEstado) {
        resultado.push(exp);
      } else if (this.criterio === "todos" && (coincideDestino || coincideEstado)) {
        resultado.push(exp);
      }
    }
    return resultado;
  }
}

// =====================================================================
// 6. ESTADÍSTICAS (Promedios por estado)
// =====================================================================
function calcularPromediosPorEstado(lista) {
  const porEstado = [];

  for (let i = 0; i < ESTADOS.length; i++) {
    const estadoActual = ESTADOS[i];
    const grupo = [];

    for (let j = 0; j < lista.length; j++) {
      if (lista[j].estado === estadoActual) {
        grupo.push(lista[j]);
      }
    }

    if (grupo.length > 0) {
      porEstado.push(calcularFilaPromedio(estadoActual, grupo));
    }
  }

  let total = null;
  if (lista.length > 0) {
    total = calcularFilaPromedio("Todas", lista);
  }

  return { porEstado: porEstado, total: total };
}

function calcularFilaPromedio(nombre, grupo) {
  let sumaPeso = 0;
  let sumaOcupacion = 0;
  let sumaCoste = 0;

  for (let i = 0; i < grupo.length; i++) {
    const exp = grupo[i];
    sumaPeso = sumaPeso + calcularPesoTotal(exp.paquetes);
    sumaOcupacion = sumaOcupacion + generarResumen(exp).porcentajeOcupacion;
    sumaCoste = sumaCoste + calcularCoste(exp);
  }

  const n = grupo.length;
  return {
    estado: nombre,
    cantidad: n,
    pesoMedio: redondear2(sumaPeso / n),
    ocupacionMedia: redondear2(sumaOcupacion / n),
    costeMedio: redondear2(sumaCoste / n)
  };
}

// =====================================================================
// 7. COMMAND (Acciones que se pueden deshacer)
// =====================================================================
class CrearExpedicionComando {
  constructor(almacen, datos) {
    this.almacen = almacen;
    this.datos = datos;
    this.resultado = null;
  }

  ejecutar() {
    this.resultado = crearExpedicion(
      this.almacen.todas(),
      this.datos.destino,
      this.datos.capacidadMaxima,
      this.datos.consumoBase
    );
    if (this.resultado.creada) {
      this.almacen.agregarExpedicion(this.resultado.expedicion);
    }
    return this.resultado.creada;
  }

  deshacer() {
    this.almacen.eliminarExpedicion(this.resultado.expedicion.id);
  }

  obtenerMensaje() {
    return this.resultado.mensaje;
  }
}

class AnadirPaqueteComando {
  constructor(almacen, idExpedicion, paquete) {
    this.almacen = almacen;
    this.id = idExpedicion;
    this.paquete = paquete;
    this.resultado = null;
    this.guardado = null;
  }

  ejecutar() {
    const exp = this.almacen.buscar(this.id);
    if (!exp) {
      this.resultado = { valido: false, mensaje: "Selecciona una expedición" };
      return false;
    }

    this.resultado = validarPaquete(exp, this.paquete);
    if (this.resultado.valido) {
      this.guardado = {
        codigo: this.paquete.codigo.trim(),
        peso: Number(this.paquete.peso),
        urgente: this.paquete.urgente
      };
      this.almacen.agregarPaquete(this.id, this.guardado);
    }
    return this.resultado.valido;
  }

  deshacer() {
    this.almacen.quitarPaquete(this.id, this.guardado.codigo);
  }

  obtenerMensaje() {
    if (this.resultado.valido) {
      return "Paquete " + this.guardado.codigo + " añadido";
    }
    return this.resultado.mensaje;
  }
}

class AvanzarEstadoComando {
  constructor(almacen, idExpedicion) {
    this.almacen = almacen;
    this.id = idExpedicion;
    this.estadoAnterior = null;
    this.resultado = null;
  }

  ejecutar() {
    const exp = this.almacen.buscar(this.id);
    if (!exp) {
      this.resultado = { cambiado: false, mensaje: "Selecciona una expedición" };
      return false;
    }

    this.estadoAnterior = exp.estado;
    this.resultado = obtenerSiguienteEstado(exp);
    if (this.resultado.cambiado) {
      this.almacen.cambiarEstado(this.id, this.resultado.nuevoEstado);
    }
    return this.resultado.cambiado;
  }

  deshacer() {
    this.almacen.cambiarEstado(this.id, this.estadoAnterior);
  }

  obtenerMensaje() {
    return this.resultado.mensaje;
  }
}

class RestablecerComando {
  constructor(almacen) {
    this.almacen = almacen;
    this.anterior = null;
  }

  ejecutar() {
    this.anterior = this.almacen.restablecer();
    return true;
  }

  deshacer() {
    this.almacen.reemplazar(this.anterior);
  }

  obtenerMensaje() {
    return "Datos restablecidos";
  }
}

class HistorialComandos {
  constructor(alCambiar) {
    this.pila = [];
    this.alCambiar = alCambiar;
  }

  ejecutar(comando) {
    const exito = comando.ejecutar();
    if (exito) {
      this.pila.push(comando);
    }
    if (this.alCambiar) {
      this.alCambiar(this.pila.length > 0);
    }
    return { exito: exito, mensaje: comando.obtenerMensaje() };
  }

  deshacer() {
    if (this.pila.length === 0) {
      return false;
    }
    const ultimo = this.pila.pop();
    ultimo.deshacer();
    if (this.alCambiar) {
      this.alCambiar(this.pila.length > 0);
    }
    return true;
  }
}

// =====================================================================
// 8. FACADE (Manejo del DOM usando createElement y appendChild)
// =====================================================================
class DOMFacade {
  constructor() {
    this.formExpedicion = document.getElementById("form-expedicion");
    this.inputDestino = document.getElementById("destino");
    this.inputCapacidad = document.getElementById("capacidad");
    this.inputConsumo = document.getElementById("consumo");
    this.btnCrear = document.getElementById("btn-crear-expedicion");

    this.selector = document.getElementById("selector-expedicion");
    this.detalle = document.getElementById("detalle-expedicion");
    this.listaPaquetes = document.getElementById("lista-paquetes");
    this.sinPaquetes = document.getElementById("sin-paquetes");

    this.formPaquete = document.getElementById("form-paquete");
    this.inputCodigo = document.getElementById("codigo");
    this.inputPeso = document.getElementById("peso");
    this.inputUrgente = document.getElementById("urgente");
    this.btnAnadirPaquete = document.getElementById("btn-anadir-paquete");

    this.btnCoste = document.getElementById("btn-calcular-coste");
    this.btnEstado = document.getElementById("btn-avanzar-estado");
    this.btnResumen = document.getElementById("btn-generar-resumen");

    this.btnRestablecer = document.getElementById("btn-restablecer");
    this.btnDeshacer = document.getElementById("btn-deshacer");

    this.mensaje = document.getElementById("mensaje");
    this.resultadoCoste = document.getElementById("resultado-coste");
    this.resultadoResumen = document.getElementById("resultado-resumen");

    this.filtroTexto = document.getElementById("filtro-texto");
    this.filtroCriterio = document.getElementById("filtro-criterio");
    this.cuerpoListado = document.getElementById("cuerpo-listado");
    this.sinResultados = document.getElementById("sin-resultados");
    this.contador = document.getElementById("contador");

    this.btnPromedios = document.getElementById("btn-promedios");
    this.cuerpoPromedios = document.getElementById("cuerpo-promedios");
    this.piePromedios = document.getElementById("pie-promedios");
    this.horaPromedios = document.getElementById("hora-promedios");
  }

  limpiarElemento(elemento) {
    while (elemento.firstChild) {
      elemento.removeChild(elemento.firstChild);
    }
  }

  crearNodo(etiqueta, texto, clase) {
    const nodo = document.createElement(etiqueta);
    if (texto !== undefined) {
      nodo.textContent = texto;
    }
    if (clase) {
      nodo.className = clase;
    }
    return nodo;
  }

  leerNuevaExpedicion() {
    const cap = this.inputCapacidad.value.trim();
    const con = this.inputConsumo.value.trim();
    return {
      destino: this.inputDestino.value,
      capacidadMaxima: cap === "" ? NaN : Number(cap),
      consumoBase: con === "" ? NaN : Number(con)
    };
  }

  limpiarFormExpedicion() {
    this.formExpedicion.reset();
  }

  pintarSelector(lista, idSeleccionado) {
    this.limpiarElemento(this.selector);

    if (lista.length === 0) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "No hay expediciones";
      this.selector.appendChild(opt);
      return;
    }

    for (let i = 0; i < lista.length; i++) {
      const exp = lista[i];
      const opt = document.createElement("option");
      opt.value = String(exp.id);
      opt.textContent = exp.destino + " - " + exp.estado;
      this.selector.appendChild(opt);
    }

    if (idSeleccionado !== null) {
      this.selector.value = String(idSeleccionado);
    }
  }

  idSeleccionado() {
    if (this.selector.value === "") {
      return null;
    }
    return Number(this.selector.value);
  }

  pintarDetalle(exp) {
    this.limpiarElemento(this.detalle);
    if (!exp) {
      return;
    }

    const filas = [
      ["Destino", exp.destino],
      ["Estado", exp.estado],
      ["Capacidad máxima", exp.capacidadMaxima + " kg"],
      ["Consumo base", String(exp.consumoBase)],
      ["Peso cargado", formatearNumero(calcularPesoTotal(exp.paquetes)) + " kg"]
    ];

    for (let i = 0; i < filas.length; i++) {
      this.detalle.appendChild(this.crearNodo("dt", filas[i][0]));
      this.detalle.appendChild(this.crearNodo("dd", filas[i][1]));
    }
  }

  pintarPaquetes(paquetes) {
    this.limpiarElemento(this.listaPaquetes);

    for (let i = 0; i < paquetes.length; i++) {
      const p = paquetes[i];
      const li = this.crearNodo("li", p.codigo + " · " + formatearNumero(p.peso) + " kg");
      if (p.urgente) {
        const span = this.crearNodo("span", "Urgente", "etiqueta--urgente");
        li.appendChild(span);
      }
      this.listaPaquetes.appendChild(li);
    }

    this.sinPaquetes.hidden = paquetes.length > 0;
  }

  leerPaquete() {
    const peso = this.inputPeso.value.trim();
    return {
      codigo: this.inputCodigo.value,
      peso: peso === "" ? NaN : Number(peso),
      urgente: this.inputUrgente.checked
    };
  }

  limpiarFormPaquete() {
    this.formPaquete.reset();
    this.inputCodigo.focus();
  }

  habilitarAnadirPaquete(activo) {
    this.btnAnadirPaquete.disabled = !activo;
  }

  habilitarAccionesExpedicion(activo) {
    this.btnCoste.disabled = !activo;
    this.btnEstado.disabled = !activo;
    this.btnResumen.disabled = !activo;
  }

  habilitarDeshacer(activo) {
    this.btnDeshacer.disabled = !activo;
  }

  mostrarMensaje(texto, tipo) {
    this.mensaje.textContent = texto;
    this.mensaje.className = "mensaje mensaje--" + tipo;
    this.mensaje.hidden = false;
  }

  mostrarCoste(coste) {
    this.resultadoCoste.textContent = "Coste de la expedición: " + formatearEuros(coste);
  }

  mostrarResumen(r) {
    this.limpiarElemento(this.resultadoResumen);
    const masPesado = r.paqueteMasPesado ? r.paqueteMasPesado : "—";

    const filas = [
      ["Total de paquetes", String(r.totalPaquetes)],
      ["Peso total", formatearNumero(r.pesoTotal) + " kg"],
      ["Paquetes urgentes", String(r.paquetesUrgentes)],
      ["Paquete más pesado", masPesado],
      ["Ocupación", formatearNumero(r.porcentajeOcupacion) + " %"]
    ];

    for (let i = 0; i < filas.length; i++) {
      this.resultadoResumen.appendChild(this.crearNodo("dt", filas[i][0]));
      this.resultadoResumen.appendChild(this.crearNodo("dd", filas[i][1]));
    }
  }

  limpiarResultados() {
    this.resultadoCoste.textContent = "";
    this.limpiarElemento(this.resultadoResumen);
  }

  leerFiltro() {
    return {
      texto: this.filtroTexto.value,
      criterio: this.filtroCriterio.value
    };
  }

  pintarListado(lista, total, texto, etiqueta, idSeleccionado) {
    this.limpiarElemento(this.cuerpoListado);

    for (let i = 0; i < lista.length; i++) {
      const exp = lista[i];
      const tr = document.createElement("tr");
      tr.dataset.id = String(exp.id);
      if (exp.id === idSeleccionado) {
        tr.className = "seleccionada";
      }

      const resumen = generarResumen(exp);

      const tdDestino = document.createElement("td");
      const btnDestino = this.crearNodo("button", exp.destino, "enlace");
      btnDestino.type = "button";
      tdDestino.appendChild(btnDestino);

      tr.appendChild(tdDestino);
      tr.appendChild(this.crearNodo("td", exp.estado));
      tr.appendChild(this.crearNodo("td", String(resumen.totalPaquetes), "num"));
      tr.appendChild(this.crearNodo("td", formatearNumero(resumen.porcentajeOcupacion) + " %", "num"));
      tr.appendChild(this.crearNodo("td", formatearEuros(calcularCoste(exp)), "num"));

      this.cuerpoListado.appendChild(tr);
    }

    if (normalizarTexto(texto) !== "") {
      this.contador.textContent = lista.length + "/" + total;
    } else {
      this.contador.textContent = String(total);
    }

    if (total === 0) {
      this.sinResultados.textContent = "No hay expediciones.";
      this.sinResultados.hidden = false;
    } else if (lista.length === 0) {
      this.sinResultados.textContent = "Ninguna expedición coincide por " + etiqueta + " con «" + texto.trim() + "».";
      this.sinResultados.hidden = false;
    } else {
      this.sinResultados.hidden = true;
    }
  }

  pintarPromedios(datosPromedios) {
    this.limpiarElemento(this.cuerpoPromedios);
    this.limpiarElemento(this.piePromedios);

    if (!datosPromedios.total) {
      const tr = document.createElement("tr");
      const td = this.crearNodo("td", "Sin datos para calcular promedios.");
      td.colSpan = 5;
      tr.appendChild(td);
      this.cuerpoPromedios.appendChild(tr);
    } else {
      for (let i = 0; i < datosPromedios.porEstado.length; i++) {
        const fila = this.crearFilaTablaPromedio(datosPromedios.porEstado[i]);
        this.cuerpoPromedios.appendChild(fila);
      }
      this.piePromedios.appendChild(this.crearFilaTablaPromedio(datosPromedios.total));
    }

    const ahora = new Date();
    this.horaPromedios.textContent = ahora.toLocaleTimeString("es-ES");
  }

  crearFilaTablaPromedio(r) {
    const tr = document.createElement("tr");
    tr.appendChild(this.crearNodo("th", r.estado));
    tr.appendChild(this.crearNodo("td", String(r.cantidad), "num"));
    tr.appendChild(this.crearNodo("td", formatearNumero(r.pesoMedio) + " kg", "num"));
    tr.appendChild(this.crearNodo("td", formatearNumero(r.ocupacionMedia) + " %", "num"));
    tr.appendChild(this.crearNodo("td", formatearEuros(r.costeMedio), "num"));
    return tr;
  }
}

// =====================================================================
// 9. CONTROLADOR PRINCIPAL
// =====================================================================
function iniciarAplicacion() {
  const almacen = AlmacenExpediciones.getInstance();
  const dom = new DOMFacade();
  const filtro = new FiltroExpediciones();
  const historial = new HistorialComandos(function(hayAcciones) {
    dom.habilitarDeshacer(hayAcciones);
  });

  const listaInicial = almacen.todas();
  let idActual = listaInicial.length > 0 ? listaInicial[0].id : null;

  function obtenerExpedicionActual() {
    if (idActual === null) {
      return null;
    }
    return almacen.buscar(idActual);
  }

  function actualizarPantalla() {
    const todas = almacen.todas();
    if (idActual !== null && !almacen.buscar(idActual)) {
      idActual = todas.length > 0 ? todas[0].id : null;
    }

    const exp = obtenerExpedicionActual();
    dom.pintarSelector(todas, idActual);
    dom.pintarDetalle(exp);
    dom.pintarPaquetes(exp ? exp.paquetes : []);
    dom.habilitarAnadirPaquete(exp !== null && exp.estado === "preparando");
    dom.habilitarAccionesExpedicion(exp !== null);
    actualizarListado();
  }

  function actualizarListado() {
    const datosFiltro = dom.leerFiltro();
    filtro.usar(datosFiltro.criterio);
    const todas = almacen.todas();
    const filtradas = filtro.aplicar(todas, datosFiltro.texto);
    dom.pintarListado(filtradas, todas.length, datosFiltro.texto, filtro.etiqueta, idActual);
  }

  function actualizarPromedios() {
    const promedios = calcularPromediosPorEstado(almacen.todas());
    dom.pintarPromedios(promedios);
  }

  // Suscribimos la vista a los cambios del Singleton (Observer)
  almacen.suscribir(function() {
    actualizarPantalla();
    dom.limpiarResultados();
  });

  function ejecutarComando(comando) {
    const res = historial.ejecutar(comando);
    dom.mostrarMensaje(res.mensaje, res.exito ? "ok" : "error");
    return res.exito;
  }

  // Evitamos que pulsar Enter recargue la página
  dom.formExpedicion.addEventListener("submit", function(e) {
    e.preventDefault();
  });
  dom.formPaquete.addEventListener("submit", function(e) {
    e.preventDefault();
  });

  // Botones y eventos
  dom.btnCrear.addEventListener("click", function() {
    const comando = new CrearExpedicionComando(almacen, dom.leerNuevaExpedicion());
    if (ejecutarComando(comando)) {
      idActual = comando.resultado.expedicion.id;
      dom.limpiarFormExpedicion();
      actualizarPantalla();
    }
  });

  dom.selector.addEventListener("change", function() {
    idActual = dom.idSeleccionado();
    dom.limpiarResultados();
    actualizarPantalla();
  });

  dom.cuerpoListado.addEventListener("click", function(e) {
    const fila = e.target.closest("tr");
    if (fila && fila.dataset.id) {
      idActual = Number(fila.dataset.id);
      dom.limpiarResultados();
      actualizarPantalla();
    }
  });

  dom.btnAnadirPaquete.addEventListener("click", function() {
    const comando = new AnadirPaqueteComando(almacen, idActual, dom.leerPaquete());
    if (ejecutarComando(comando)) {
      dom.limpiarFormPaquete();
    }
  });

  dom.btnCoste.addEventListener("click", function() {
    const exp = obtenerExpedicionActual();
    if (exp) {
      dom.mostrarCoste(calcularCoste(exp));
    }
  });

  dom.btnEstado.addEventListener("click", function() {
    const comando = new AvanzarEstadoComando(almacen, idActual);
    ejecutarComando(comando);
  });

  dom.btnResumen.addEventListener("click", function() {
    const exp = obtenerExpedicionActual();
    if (exp) {
      dom.mostrarResumen(generarResumen(exp));
    }
  });

  dom.btnRestablecer.addEventListener("click", function() {
    const comando = new RestablecerComando(almacen);
    ejecutarComando(comando);
    const todas = almacen.todas();
    idActual = todas.length > 0 ? todas[0].id : null;
    actualizarPantalla();
  });

  dom.btnDeshacer.addEventListener("click", function() {
    if (historial.deshacer()) {
      dom.mostrarMensaje("Última acción deshecha", "info");
    }
  });

  dom.filtroTexto.addEventListener("input", actualizarListado);
  dom.filtroCriterio.addEventListener("change", actualizarListado);
  dom.btnPromedios.addEventListener("click", actualizarPromedios);

  // Arranque inicial
  actualizarPantalla();
  actualizarPromedios();
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", iniciarAplicacion);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    calcularPesoTotal,
    crearExpedicion,
    validarPaquete,
    calcularCoste,
    obtenerSiguienteEstado,
    generarResumen,
    calcularPromediosPorEstado,
    FiltroExpediciones,
    AlmacenExpediciones,
    expedicionesIniciales
  };
}
