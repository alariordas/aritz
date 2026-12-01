'use strict';

/**
 * Punto de entrada: conecta el modelo (TrenStore), la vista
 * (DOMFacade) y los patrones Strategy, Observer y Command.
 */
document.addEventListener('DOMContentLoaded', () => {
  const store = TrenStore.getInstance();   // Singleton
  const dom = new DOMFacade();             // Facade
  const filtro = new Filtro();             // Strategy (contexto)
  const comandos = new GestorComandos({    // Command (invocador)
    alCambiar: (gestor) => dom.setDeshacerHabilitado(gestor.puedeDeshacer),
  });

  /* ---------------- Funciones de la aplicación ---------------- */

  const refrescarListado = () => {
    const { texto, criterio } = dom.leerBusqueda();
    filtro.setEstrategia(criterio);
    const visibles = filtro.aplicar(store.obtenerTodos(), texto);
    dom.renderTrenes(visibles, { total: store.total, consulta: texto, etiqueta: filtro.etiqueta });
    dom.setVaciarHabilitado(store.total > 0);
  };

  const calcularEstadisticas = () => {
    dom.renderEstadisticas(Estadisticas.calcular(store.obtenerTodos()));
  };

  const guardarTren = (datos) => {
    const errores = Tren.validar(datos);
    if (Object.keys(errores).length > 0) {
      dom.mostrarErroresFormulario(errores);
      dom.mostrarMensaje('Revisa los campos marcados.', 'error');
      return;
    }

    const valores = {
      nombre: datos.nombre,
      tipo: datos.tipo,
      velocidad: Number(datos.velocidad),
      capacidad: Number(datos.capacidad),
    };

    const comando = datos.id && store.obtenerPorId(datos.id)
      ? new EditarTrenComando(store, datos.id, valores)
      : new AgregarTrenComando(store, new Tren(valores));

    comandos.ejecutar(comando);
    dom.limpiarFormulario();
    dom.mostrarMensaje(comando.descripcion, 'exito');
  };

  const accionTren = (accion, id) => {
    const tren = store.obtenerPorId(id);
    if (!tren) return;
    if (accion === 'editar') {
      dom.cargarEnFormulario(tren);
    } else if (accion === 'eliminar') {
      const comando = comandos.ejecutar(new EliminarTrenComando(store, id));
      dom.mostrarMensaje(`${comando.descripcion} Puedes deshacerlo.`, 'info');
      if (dom.leerFormulario().id === id) dom.limpiarFormulario();
    }
  };

  const vaciarTodo = () => {
    if (store.total === 0) return;
    if (!dom.confirmar(`¿Seguro que quieres borrar los ${store.total} trenes?`)) return;
    const comando = comandos.ejecutar(new VaciarTodoComando(store));
    dom.limpiarFormulario();
    dom.mostrarMensaje(`${comando.descripcion} Puedes deshacerlo.`, 'info');
  };

  const deshacer = () => {
    const comando = comandos.deshacer();
    if (comando) dom.mostrarMensaje('Última acción deshecha.', 'info');
  };

  const cargarEjemplo = () => {
    const ejemplos = [
      { nombre: 'AVE Madrid–Sevilla', tipo: 'Alta velocidad', velocidad: 300, capacidad: 404 },
      { nombre: 'AVE Madrid–Barcelona', tipo: 'Alta velocidad', velocidad: 310, capacidad: 438 },
      { nombre: 'Alvia Madrid–Gijón', tipo: 'Larga distancia', velocidad: 250, capacidad: 265 },
      { nombre: 'Intercity Valencia', tipo: 'Larga distancia', velocidad: 200, capacidad: 300 },
      { nombre: 'Avant Toledo', tipo: 'Media distancia', velocidad: 250, capacidad: 299 },
      { nombre: 'C-4 Parla', tipo: 'Cercanías', velocidad: 120, capacidad: 900 },
      { nombre: 'R2 Nord', tipo: 'Cercanías', velocidad: 120, capacidad: 1050 },
      { nombre: 'Regional Zamora', tipo: 'Regional', velocidad: 160, capacidad: 180 },
    ].map((d) => new Tren(d));
    const comando = comandos.ejecutar(new CargarEjemploComando(store, ejemplos));
    dom.mostrarMensaje(comando.descripcion, 'exito');
  };

  /* ---------------- Observer: reacciones a los cambios del store ---------------- */

  store.suscribir(refrescarListado);
  store.suscribir(() => dom.marcarEstadisticasDesactualizadas(true));

  /* ---------------- Eventos (todos registrados a través de la fachada) ---------------- */

  dom.onGuardar(guardarTren);
  dom.onCancelarEdicion(() => dom.limpiarFormulario());
  dom.onBuscar(refrescarListado);
  dom.onAccionTren(accionTren);
  dom.onVaciar(vaciarTodo);
  dom.onDeshacer(deshacer);
  dom.onCargarEjemplo(cargarEjemplo);
  dom.onCalcular(() => {
    calcularEstadisticas();
    dom.mostrarMensaje('Promedios recalculados.', 'exito', 2000);
  });

  /* ---------------- Arranque ---------------- */

  dom.rellenarTipos(Tren.TIPOS);
  refrescarListado();
  calcularEstadisticas(); // las estadísticas se generan al entrar
});
