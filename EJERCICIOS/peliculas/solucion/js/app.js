'use strict';

/** Arranque: une Singleton, Facade, Strategy, Observer y Command. */
document.addEventListener('DOMContentLoaded', () => {
  const videoteca = Videoteca.getInstance();                       // Singleton
  const dom = new DOMFacade();                                     // Facade
  const buscador = new Buscador();                                 // Strategy
  const historial = new Historial((puede) => dom.activarDeshacer(puede)); // Command

  const ejecutar = (comando, tipoAviso = 'ok') => {
    historial.ejecutar(comando);
    dom.avisar(comando.mensaje, tipoAviso);
  };

  /* ---------- Casos de uso ---------- */
  const refrescarListado = () => {
    const { texto, criterio, orden } = dom.leerBusqueda();
    buscador.usarBusqueda(criterio);
    buscador.usarOrden(orden);
    const visibles = buscador.aplicar(videoteca.todas(), texto);
    dom.pintarPeliculas(visibles, { total: videoteca.total, texto, descripcion: buscador.descripcion });
    dom.activarVaciar(videoteca.total > 0);
  };

  const recalcular = () => dom.pintarEstadisticas(Estadisticas.calcular(videoteca.todas()));

  const guardar = (datos) => {
    const errores = Pelicula.validar(datos);
    dom.mostrarErrores(errores);
    if (Object.keys(errores).length) {
      dom.avisar('Corrige los campos marcados.', 'error');
      return;
    }
    const valores = {
      titulo: datos.titulo,
      genero: datos.genero,
      duracion: Number(datos.duracion),
      puntuacion: Number(datos.puntuacion),
      vista: datos.vista,
    };
    ejecutar(datos.id && videoteca.buscar(datos.id)
      ? new EditarComando(videoteca, datos.id, valores)
      : new AnadirComando(videoteca, new Pelicula(valores)));
    dom.limpiarFormulario();
  };

  const accionPelicula = (accion, id) => {
    const pelicula = videoteca.buscar(id);
    if (!pelicula) return;
    switch (accion) {
      case 'editar':
        dom.editar(pelicula);
        break;
      case 'alternar':
        ejecutar(new AlternarVistaComando(videoteca, id), 'info');
        break;
      case 'eliminar':
        ejecutar(new EliminarComando(videoteca, id), 'info');
        if (dom.idEnEdicion() === id) dom.limpiarFormulario();
        break;
      default:
        break;
    }
  };

  const borrarTodo = () => {
    if (!videoteca.total) return;
    if (!dom.confirmar(`¿Borrar las ${videoteca.total} películas? Podrás deshacerlo.`)) return;
    ejecutar(new BorrarTodoComando(videoteca), 'info');
    dom.limpiarFormulario();
  };

  const deshacer = () => {
    if (historial.deshacer()) dom.avisar('Acción deshecha.', 'info');
  };

  const cargarDemo = () => {
    const base = Date.now();
    const demo = [
      ['Mad Max: Fury Road', 'Acción', 120, 8.1, true],
      ['John Wick', 'Acción', 101, 7.4, false],
      ['Superbad', 'Comedia', 113, 7.6, true],
      ['El gran Lebowski', 'Comedia', 117, 8.1, false],
      ['Cadena perpetua', 'Drama', 142, 9.3, true],
      ['Interstellar', 'Ciencia ficción', 169, 8.7, true],
      ['Blade Runner 2049', 'Ciencia ficción', 164, 8.0, false],
      ['El resplandor', 'Terror', 146, 8.4, false],
      ['El viaje de Chihiro', 'Animación', 125, 8.6, true],
      ['Coco', 'Animación', 105, 8.4, true],
    ].map(([titulo, genero, duracion, puntuacion, vista], i) =>
      new Pelicula({ titulo, genero, duracion, puntuacion, vista, creada: base + i }));
    ejecutar(new AnadirVariasComando(videoteca, demo));
  };

  /* ---------- Observer ---------- */
  videoteca.suscribir(refrescarListado);
  videoteca.suscribir(() => dom.marcarEstadisticasPendientes(true));

  /* ---------- Eventos vía fachada ---------- */
  dom.onGuardar(guardar);
  dom.onCancelar(() => dom.limpiarFormulario());
  dom.onBuscar(refrescarListado);
  dom.onAccionPelicula(accionPelicula);
  dom.onVaciar(borrarTodo);
  dom.onDeshacer(deshacer);
  dom.onDemo(cargarDemo);
  dom.onRecalcular(() => { recalcular(); dom.avisar('Medias recalculadas.', 'ok'); });

  /* ---------- Inicio ---------- */
  dom.cargarGeneros(Pelicula.GENEROS);
  refrescarListado();
  recalcular(); // al entrar
});
