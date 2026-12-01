'use strict';

/**
 * ============================================================
 *  PATRÓN ESTRUCTURAL — FACADE (DOMFacade)
 * ============================================================
 * Única clase que toca el DOM. El resto de la aplicación trabaja
 * con métodos de alto nivel (leerFormulario, renderTrenes,
 * renderEstadisticas…) sin conocer ids, nodos ni eventos.
 */
class DOMFacade {
  #el;
  #temporizadorMensaje = null;

  constructor() {
    const $ = (id) => {
      const nodo = document.getElementById(id);
      if (!nodo) throw new Error(`DOMFacade: no existe el elemento #${id}`);
      return nodo;
    };

    this.#el = {
      form: $('form-tren'),
      tituloForm: $('titulo-form'),
      id: $('tren-id'),
      nombre: $('nombre'),
      tipo: $('tipo'),
      velocidad: $('velocidad'),
      capacidad: $('capacidad'),
      btnGuardar: $('btn-guardar'),
      btnCancelar: $('btn-cancelar'),
      formBusqueda: $('form-busqueda'),
      busqueda: $('busqueda'),
      criterio: $('criterio'),
      cuerpoTabla: $('cuerpo-tabla'),
      tabla: $('tabla-trenes'),
      sinResultados: $('sin-resultados'),
      contador: $('contador'),
      mensaje: $('mensaje'),
      btnDeshacer: $('btn-deshacer'),
      btnEjemplo: $('btn-ejemplo'),
      btnVaciar: $('btn-vaciar'),
      btnCalcular: $('btn-calcular'),
      estadisticas: $('estadisticas'),
      statsFecha: $('stats-fecha'),
      statsAviso: $('stats-aviso'),
    };
  }

  /* ---------------- Utilidad interna ---------------- */

  #crear(etiqueta, { texto, clase, atributos = {} } = {}, hijos = []) {
    const nodo = document.createElement(etiqueta);
    if (texto !== undefined) nodo.textContent = texto; // textContent → sin riesgo de XSS
    if (clase) nodo.className = clase;
    Object.entries(atributos).forEach(([k, v]) => nodo.setAttribute(k, v));
    hijos.forEach((h) => nodo.append(h));
    return nodo;
  }

  /* ---------------- Formulario ---------------- */

  rellenarTipos(tipos) {
    tipos.forEach((tipo) => this.#el.tipo.append(new Option(tipo, tipo)));
  }

  leerFormulario() {
    const { id, nombre, tipo, velocidad, capacidad } = this.#el;
    return {
      id: id.value || null,
      nombre: nombre.value.trim(),
      tipo: tipo.value,
      velocidad: velocidad.value.trim(),
      capacidad: capacidad.value.trim(),
    };
  }

  mostrarErroresFormulario(errores) {
    let primero = null;
    ['nombre', 'tipo', 'velocidad', 'capacidad'].forEach((campo) => {
      const input = this.#el[campo];
      const msg = errores[campo] ?? '';
      document.getElementById(`error-${campo}`).textContent = msg;
      input.setAttribute('aria-invalid', String(Boolean(msg)));
      if (msg && !primero) primero = input;
    });
    primero?.focus();
  }

  limpiarFormulario() {
    this.#el.form.reset();
    this.#el.id.value = '';
    this.mostrarErroresFormulario({});
    this.#modoFormulario(false);
  }

  cargarEnFormulario(tren) {
    const { id, nombre, tipo, velocidad, capacidad } = this.#el;
    id.value = tren.id;
    nombre.value = tren.nombre;
    tipo.value = tren.tipo;
    velocidad.value = tren.velocidad;
    capacidad.value = tren.capacidad;
    this.mostrarErroresFormulario({});
    this.#modoFormulario(true);
    nombre.focus();
    this.#el.form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  #modoFormulario(editando) {
    this.#el.tituloForm.textContent = editando ? 'Editar tren' : 'Añadir tren';
    this.#el.btnGuardar.textContent = editando ? 'Guardar cambios' : 'Añadir tren';
    this.#el.btnCancelar.hidden = !editando;
  }

  /* ---------------- Búsqueda ---------------- */

  leerBusqueda() {
    return { texto: this.#el.busqueda.value, criterio: this.#el.criterio.value };
  }

  /* ---------------- Listado ---------------- */

  /**
   * @param {Tren[]} trenes  lista ya filtrada
   * @param {{ total: number, consulta: string, etiqueta: string }} info
   */
  renderTrenes(trenes, { total, consulta, etiqueta }) {
    const filas = trenes.map((t) =>
      this.#crear('tr', { atributos: { 'data-id': t.id } }, [
        this.#crear('td', { texto: t.nombre }),
        this.#crear('td', {}, [this.#crear('span', { texto: t.tipo, clase: 'etiqueta-tipo' })]),
        this.#crear('td', { texto: Utils.formatearNumero(t.velocidad), clase: 'num' }),
        this.#crear('td', { texto: Utils.formatearNumero(t.capacidad), clase: 'num' }),
        this.#crear('td', {}, [
          this.#crear('button', {
            texto: 'Editar', clase: 'btn btn--secundario btn--mini',
            atributos: { type: 'button', 'data-accion': 'editar', 'aria-label': `Editar ${t.nombre}` },
          }),
          this.#crear('button', {
            texto: 'Eliminar', clase: 'btn btn--peligro btn--mini',
            atributos: { type: 'button', 'data-accion': 'eliminar', 'aria-label': `Eliminar ${t.nombre}` },
          }),
        ]),
      ])
    );
    this.#el.cuerpoTabla.replaceChildren(...filas);

    const hayFiltro = Utils.normalizar(consulta) !== '';
    this.#el.contador.textContent = hayFiltro ? `${trenes.length}/${total}` : String(total);

    let vacio = '';
    if (total === 0) {
      vacio = 'Todavía no hay trenes registrados. Añade uno con el formulario.';
    } else if (trenes.length === 0) {
      vacio = `No se encontraron trenes cuyo ${etiqueta} coincida con «${consulta.trim()}».`;
    }
    this.#el.sinResultados.textContent = vacio;
    this.#el.sinResultados.hidden = !vacio;
    this.#el.tabla.hidden = Boolean(vacio);
  }

  /* ---------------- Estadísticas ---------------- */

  renderEstadisticas({ porTipo, global }) {
    const tarjeta = (r, extra = '') =>
      this.#crear('article', { clase: `stat ${extra}`.trim() }, [
        this.#crear('h3', {}, [
          r.tipo,
          this.#crear('small', { texto: `${r.cantidad} ${r.cantidad === 1 ? 'tren' : 'trenes'}` }),
        ]),
        this.#crear('dl', {}, [
          this.#crear('dt', { texto: 'Velocidad media' }),
          this.#crear('dd', { texto: `${Utils.formatearNumero(r.velocidadMedia, 1)} km/h` }),
          this.#crear('dt', { texto: 'Capacidad media' }),
          this.#crear('dd', { texto: `${Utils.formatearNumero(r.capacidadMedia, 1)} plazas` }),
        ]),
      ]);

    const nodos = global
      ? [tarjeta(global, 'stat--global'), ...porTipo.map((r) => tarjeta(r))]
      : [this.#crear('p', { texto: 'No hay datos para calcular promedios.', clase: 'vacio' })];

    this.#el.estadisticas.replaceChildren(...nodos);

    const ahora = new Date();
    this.#el.statsFecha.dateTime = ahora.toISOString();
    this.#el.statsFecha.textContent = ahora.toLocaleString('es-ES');
    this.marcarEstadisticasDesactualizadas(false);
  }

  marcarEstadisticasDesactualizadas(desactualizadas) {
    this.#el.statsAviso.hidden = !desactualizadas;
  }

  /* ---------------- Mensajes y estado ---------------- */

  mostrarMensaje(texto, tipo = 'info', ms = 3500) {
    const m = this.#el.mensaje;
    m.textContent = texto;
    m.className = `mensaje mensaje--${tipo}`;
    m.hidden = false;
    clearTimeout(this.#temporizadorMensaje);
    this.#temporizadorMensaje = setTimeout(() => { m.hidden = true; }, ms);
  }

  confirmar(texto) {
    return window.confirm(texto);
  }

  setDeshacerHabilitado(habilitado) {
    this.#el.btnDeshacer.disabled = !habilitado;
  }

  setVaciarHabilitado(habilitado) {
    this.#el.btnVaciar.disabled = !habilitado;
  }

  /* ---------------- Registro de eventos ---------------- */

  onGuardar(manejador) {
    this.#el.form.addEventListener('submit', (e) => {
      e.preventDefault();
      manejador(this.leerFormulario());
    });
  }

  onCancelarEdicion(manejador) {
    this.#el.btnCancelar.addEventListener('click', manejador);
  }

  onBuscar(manejador) {
    this.#el.formBusqueda.addEventListener('submit', (e) => e.preventDefault()); // Enter no recarga
    this.#el.busqueda.addEventListener('input', () => manejador(this.leerBusqueda()));
    this.#el.criterio.addEventListener('change', () => manejador(this.leerBusqueda()));
  }

  /** Delegación de eventos: un único listener para todos los botones de la tabla. */
  onAccionTren(manejador) {
    this.#el.cuerpoTabla.addEventListener('click', (e) => {
      const boton = e.target.closest('button[data-accion]');
      if (!boton) return;
      const id = boton.closest('tr')?.dataset.id;
      if (id) manejador(boton.dataset.accion, id);
    });
  }

  onDeshacer(manejador) { this.#el.btnDeshacer.addEventListener('click', manejador); }
  onCargarEjemplo(manejador) { this.#el.btnEjemplo.addEventListener('click', manejador); }
  onVaciar(manejador) { this.#el.btnVaciar.addEventListener('click', manejador); }
  onCalcular(manejador) { this.#el.btnCalcular.addEventListener('click', manejador); }
}
