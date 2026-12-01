'use strict';

/**
 * SINGLETON + OBSERVER (sujeto) + persistencia en LocalStorage.
 * Es la única fuente de verdad del array de películas.
 */
class Videoteca {
  static #instancia = null;
  static #desdeGetInstance = false;
  static CLAVE = 'videoteca.peliculas';

  #peliculas = [];
  #suscriptores = new Set();

  constructor() {
    if (!Videoteca.#desdeGetInstance) {
      throw new Error('Videoteca es un Singleton: usa Videoteca.getInstance().');
    }
    this.#peliculas = this.#leer();
  }

  static getInstance() {
    if (!Videoteca.#instancia) {
      Videoteca.#desdeGetInstance = true;
      Videoteca.#instancia = new Videoteca();
      Videoteca.#desdeGetInstance = false;
    }
    return Videoteca.#instancia;
  }

  /* ---------- Observer ---------- */
  suscribir(fn) {
    this.#suscriptores.add(fn);
    return () => this.#suscriptores.delete(fn);
  }

  #avisar(accion) {
    const copia = this.todas();
    this.#suscriptores.forEach((fn) => fn({ accion, peliculas: copia }));
  }

  /* ---------- Lectura ---------- */
  todas() { return [...this.#peliculas]; }
  buscar(id) { return this.#peliculas.find((p) => p.id === id) ?? null; }
  get total() { return this.#peliculas.length; }

  /* ---------- Escritura: cada método guarda y avisa ---------- */
  insertar(pelicula, posicion = this.#peliculas.length) {
    this.#peliculas.splice(posicion, 0, pelicula);
    this.#commit('insertar');
  }

  /** Devuelve la versión anterior para poder deshacer. */
  modificar(id, cambios) {
    const i = this.#peliculas.findIndex((p) => p.id === id);
    if (i === -1) return null;
    const anterior = this.#peliculas[i];
    this.#peliculas[i] = anterior.con(cambios);
    this.#commit('modificar');
    return anterior;
  }

  /** Devuelve { pelicula, posicion } para poder deshacer. */
  quitar(id) {
    const i = this.#peliculas.findIndex((p) => p.id === id);
    if (i === -1) return null;
    const [pelicula] = this.#peliculas.splice(i, 1);
    this.#commit('quitar');
    return { pelicula, posicion: i };
  }

  /** Sustituye toda la colección (borrar todo, deshacer, datos de ejemplo). */
  reemplazar(peliculas) {
    this.#peliculas = [...peliculas];
    this.#commit('reemplazar');
  }

  /* ---------- LocalStorage ---------- */
  #commit(accion) {
    this.#escribir();
    this.#avisar(accion);
  }

  #escribir() {
    try {
      if (this.#peliculas.length === 0) localStorage.removeItem(Videoteca.CLAVE);
      else localStorage.setItem(Videoteca.CLAVE, JSON.stringify(this.#peliculas));
    } catch (e) {
      console.error('No se pudo guardar en LocalStorage', e);
    }
  }

  #leer() {
    try {
      const json = localStorage.getItem(Videoteca.CLAVE);
      if (!json) return [];
      const datos = JSON.parse(json);
      if (!Array.isArray(datos)) throw new Error('No es un array');
      return datos.map(Pelicula.desdeObjeto).filter(Boolean);
    } catch (e) {
      console.warn('Datos guardados no válidos: se empieza de cero.', e);
      try { localStorage.removeItem(Videoteca.CLAVE); } catch { /* sin acceso */ }
      return [];
    }
  }
}
