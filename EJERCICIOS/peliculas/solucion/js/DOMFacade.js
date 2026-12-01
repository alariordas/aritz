'use strict';

/**
 * FACADE
 * Única clase que conoce el HTML. La aplicación solo llama a métodos
 * como leerFormulario(), pintarPeliculas() o onGuardar().
 */
class DOMFacade {
  #e = {};
  #temporizador = null;

  constructor() {
    const ids = [
      'form-pelicula', 'titulo-form', 'pelicula-id', 'titulo', 'genero', 'duracion', 'puntuacion', 'vista',
      'btn-guardar', 'btn-cancelar', 'form-buscar', 'busqueda', 'criterio', 'orden', 'aviso', 'lista', 'vacio',
      'contador', 'btn-deshacer', 'btn-demo', 'btn-vaciar', 'btn-recalcular', 'stats-cuerpo', 'stats-pie',
      'stats-hora', 'stats-pendiente',
    ];
    ids.forEach((id) => {
      const nodo = document.getElementById(id);
      if (!nodo) throw new Error(`Falta #${id} en el HTML`);
      this.#e[id] = nodo;
    });
  }

  /* ---------- Creación segura de nodos (textContent, sin innerHTML) ---------- */
  #nodo(etiqueta, { texto, clase, attrs = {} } = {}, hijos = []) {
    const n = document.createElement(etiqueta);
    if (texto !== undefined) n.textContent = texto;
    if (clase) n.className = clase;
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    n.append(...hijos);
    return n;
  }

  /* ---------- Formulario ---------- */
  cargarGeneros(generos) {
    generos.forEach((g) => this.#e.genero.append(new Option(g, g)));
  }

  leerFormulario() {
    const e = this.#e;
    return {
      id: e['pelicula-id'].value || null,
      titulo: e.titulo.value.trim(),
      genero: e.genero.value,
      duracion: e.duracion.value.trim(),
      puntuacion: e.puntuacion.value.trim().replace(',', '.'),
      vista: e.vista.checked,
    };
  }

  mostrarErrores(errores) {
    let primero = null;
    ['titulo', 'genero', 'duracion', 'puntuacion'].forEach((campo) => {
      const mensaje = errores[campo] ?? '';
      document.getElementById(`error-${campo}`).textContent = mensaje;
      this.#e[campo].setAttribute('aria-invalid', String(Boolean(mensaje)));
      if (mensaje && !primero) primero = this.#e[campo];
    });
    primero?.focus();
  }

  editar(pelicula) {
    const e = this.#e;
    e['pelicula-id'].value = pelicula.id;
    e.titulo.value = pelicula.titulo;
    e.genero.value = pelicula.genero;
    e.duracion.value = pelicula.duracion;
    e.puntuacion.value = pelicula.puntuacion;
    e.vista.checked = pelicula.vista;
    this.mostrarErrores({});
    this.#modoEdicion(true);
    e.titulo.focus();
  }

  limpiarFormulario() {
    this.#e['form-pelicula'].reset();
    this.#e['pelicula-id'].value = '';
    this.mostrarErrores({});
    this.#modoEdicion(false);
  }

  idEnEdicion() { return this.#e['pelicula-id'].value || null; }

  #modoEdicion(activo) {
    this.#e['titulo-form'].textContent = activo ? 'Editar película' : 'Nueva película';
    this.#e['btn-guardar'].textContent = activo ? 'Guardar cambios' : 'Añadir película';
    this.#e['btn-cancelar'].hidden = !activo;
  }

  /* ---------- Búsqueda ---------- */
  leerBusqueda() {
    return { texto: this.#e.busqueda.value, criterio: this.#e.criterio.value, orden: this.#e.orden.value };
  }

  /* ---------- Listado ---------- */
  pintarPeliculas(peliculas, { total, texto, descripcion }) {
    const items = peliculas.map((p) =>
      this.#nodo('li', { clase: `peli${p.vista ? ' peli--vista' : ''}`, attrs: { 'data-id': p.id } }, [
        this.#nodo('span', {
          texto: Utilidades.numero(p.puntuacion, 1), clase: 'peli__nota',
          attrs: { 'aria-label': `Puntuación ${p.puntuacion}` },
        }),
        this.#nodo('div', { clase: 'peli__info' }, [
          this.#nodo('p', { texto: p.titulo, clase: 'peli__titulo' }),
          this.#nodo('p', {
            texto: `${p.genero} · ${Utilidades.duracion(p.duracion)} · ${p.vista ? '✔ Vista' : 'Pendiente'}`,
            clase: 'peli__meta',
          }),
        ]),
        this.#nodo('div', { clase: 'peli__acciones' }, [
          this.#boton(p.vista ? 'No vista' : 'Vista', 'alternar', p.titulo),
          this.#boton('Editar', 'editar', p.titulo),
          this.#boton('Eliminar', 'eliminar', p.titulo, 'btn--peligro'),
        ]),
      ])
    );
    this.#e.lista.replaceChildren(...items);

    const hayFiltro = Utilidades.normalizar(texto) !== '';
    this.#e.contador.value = hayFiltro ? `${peliculas.length}/${total}` : String(total);

    let mensaje = '';
    if (total === 0) mensaje = 'La videoteca está vacía. Añade tu primera película.';
    else if (peliculas.length === 0) mensaje = `Ninguna película coincide por ${descripcion} con «${texto.trim()}».`;
    this.#e.vacio.textContent = mensaje;
    this.#e.vacio.hidden = !mensaje;
  }

  #boton(texto, accion, titulo, extra = '') {
    return this.#nodo('button', {
      texto, clase: `btn btn--mini ${extra}`.trim(),
      attrs: { type: 'button', 'data-accion': accion, 'aria-label': `${texto}: ${titulo}` },
    });
  }

  /* ---------- Estadísticas ---------- */
  pintarEstadisticas({ porGenero, total }) {
    const fila = (r, celda = 'td') => this.#nodo('tr', {}, [
      this.#nodo(celda === 'th' ? 'th' : 'td', { texto: r.genero, attrs: celda === 'th' ? { scope: 'row' } : {} }),
      this.#nodo('td', { texto: String(r.cantidad), clase: 'num' }),
      this.#nodo('td', { texto: Utilidades.duracion(r.duracionMedia), clase: 'num' }),
      this.#nodo('td', { texto: `${Utilidades.numero(r.puntuacionMedia, 2)} / 10`, clase: 'num' }),
    ]);

    if (!total) {
      this.#e['stats-cuerpo'].replaceChildren(
        this.#nodo('tr', {}, [this.#nodo('td', { texto: 'Sin datos todavía.', attrs: { colspan: '4' } })])
      );
      this.#e['stats-pie'].replaceChildren();
    } else {
      this.#e['stats-cuerpo'].replaceChildren(...porGenero.map((r) => fila(r, 'th')));
      this.#e['stats-pie'].replaceChildren(fila(total));
    }

    const ahora = new Date();
    this.#e['stats-hora'].dateTime = ahora.toISOString();
    this.#e['stats-hora'].textContent = ahora.toLocaleTimeString('es-ES');
    this.marcarEstadisticasPendientes(false);
  }

  marcarEstadisticasPendientes(pendiente) { this.#e['stats-pendiente'].hidden = !pendiente; }

  /* ---------- Avisos y estado ---------- */
  avisar(texto, tipo = 'info') {
    const a = this.#e.aviso;
    a.textContent = texto;
    a.className = `aviso${tipo === 'info' ? '' : ` aviso--${tipo}`}`;
    a.hidden = false;
    clearTimeout(this.#temporizador);
    this.#temporizador = setTimeout(() => { a.hidden = true; }, 3500);
  }

  confirmar(pregunta) { return window.confirm(pregunta); }
  activarDeshacer(activo) { this.#e['btn-deshacer'].disabled = !activo; }
  activarVaciar(activo) { this.#e['btn-vaciar'].disabled = !activo; }

  /* ---------- Eventos ---------- */
  onGuardar(fn) {
    this.#e['form-pelicula'].addEventListener('submit', (ev) => {
      ev.preventDefault();
      fn(this.leerFormulario());
    });
  }
  onCancelar(fn) { this.#e['btn-cancelar'].addEventListener('click', fn); }

  onBuscar(fn) {
    this.#e['form-buscar'].addEventListener('submit', (ev) => ev.preventDefault());
    this.#e.busqueda.addEventListener('input', fn);
    this.#e.criterio.addEventListener('change', fn);
    this.#e.orden.addEventListener('change', fn);
  }

  /** Delegación: un solo listener para los botones de todas las tarjetas. */
  onAccionPelicula(fn) {
    this.#e.lista.addEventListener('click', (ev) => {
      const boton = ev.target.closest('button[data-accion]');
      const id = boton?.closest('li')?.dataset.id;
      if (id) fn(boton.dataset.accion, id);
    });
  }

  onDeshacer(fn) { this.#e['btn-deshacer'].addEventListener('click', fn); }
  onDemo(fn) { this.#e['btn-demo'].addEventListener('click', fn); }
  onVaciar(fn) { this.#e['btn-vaciar'].addEventListener('click', fn); }
  onRecalcular(fn) { this.#e['btn-recalcular'].addEventListener('click', fn); }
}
