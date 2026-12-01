'use strict';

/**
 * ============================================================
 *  PATRÓN CREACIONAL — SINGLETON
 *  PATRÓN DE COMPORTAMIENTO — OBSERVER (el store es el "sujeto")
 * ============================================================
 * TrenStore es la única fuente de verdad: contiene el array de
 * trenes, lo sincroniza con LocalStorage y avisa a sus observadores
 * cada vez que cambia. Solo puede existir una instancia, que se
 * obtiene con TrenStore.getInstance().
 */
class TrenStore {
  static #instancia = null;
  static #creando = false;
  static CLAVE_STORAGE = 'gestor-trenes.v1';

  #trenes = [];
  #observadores = new Set();

  constructor() {
    if (!TrenStore.#creando) {
      throw new Error('TrenStore es un Singleton: usa TrenStore.getInstance().');
    }
    this.#trenes = this.#cargar();
  }

  /** Punto de acceso global a la única instancia. */
  static getInstance() {
    if (!TrenStore.#instancia) {
      TrenStore.#creando = true;
      TrenStore.#instancia = new TrenStore();
      TrenStore.#creando = false;
    }
    return TrenStore.#instancia;
  }

  /* ---------------- Observer ---------------- */

  /**
   * Registra un observador. Devuelve una función para darlo de baja.
   * @param {(evento: {tipo: string, trenes: Tren[]}) => void} observador
   */
  suscribir(observador) {
    this.#observadores.add(observador);
    return () => this.#observadores.delete(observador);
  }

  #notificar(tipo) {
    const evento = { tipo, trenes: this.obtenerTodos() };
    this.#observadores.forEach((obs) => obs(evento));
  }

  /* ---------------- Consultas ---------------- */

  /** Devuelve una copia del array (nadie modifica el original desde fuera). */
  obtenerTodos() {
    return [...this.#trenes];
  }

  obtenerPorId(id) {
    return this.#trenes.find((t) => t.id === id) ?? null;
  }

  get total() {
    return this.#trenes.length;
  }

  /* ---------------- Mutaciones (cada una persiste y notifica) ---------------- */

  agregar(tren, indice = this.#trenes.length) {
    this.#trenes.splice(indice, 0, tren);
    this.#confirmar('agregar');
    return tren;
  }

  /** Sustituye un tren y devuelve la versión anterior (para poder deshacer). */
  actualizar(id, cambios) {
    const indice = this.#trenes.findIndex((t) => t.id === id);
    if (indice === -1) return null;
    const anterior = this.#trenes[indice];
    this.#trenes[indice] = anterior.con(cambios);
    this.#confirmar('actualizar');
    return anterior;
  }

  /** Elimina un tren y devuelve { tren, indice } para poder restaurarlo. */
  eliminar(id) {
    const indice = this.#trenes.findIndex((t) => t.id === id);
    if (indice === -1) return null;
    const [tren] = this.#trenes.splice(indice, 1);
    this.#confirmar('eliminar');
    return { tren, indice };
  }

  /** Vacía el array y LocalStorage. Devuelve la copia de seguridad. */
  vaciar() {
    const copia = this.obtenerTodos();
    this.#trenes = [];
    try {
      localStorage.removeItem(TrenStore.CLAVE_STORAGE);
    } catch (e) {
      console.warn('No se pudo limpiar LocalStorage:', e);
    }
    this.#notificar('vaciar');
    return copia;
  }

  /** Reemplaza todo el contenido (se usa para deshacer y cargar ejemplos). */
  reemplazar(trenes) {
    this.#trenes = [...trenes];
    this.#confirmar('reemplazar');
  }

  /* ---------------- Persistencia ---------------- */

  #confirmar(tipo) {
    this.#guardar();
    this.#notificar(tipo);
  }

  #guardar() {
    try {
      if (this.#trenes.length === 0) {
        localStorage.removeItem(TrenStore.CLAVE_STORAGE);
      } else {
        localStorage.setItem(TrenStore.CLAVE_STORAGE, JSON.stringify(this.#trenes));
      }
    } catch (e) {
      console.error('Error al guardar en LocalStorage:', e);
    }
  }

  #cargar() {
    try {
      const json = localStorage.getItem(TrenStore.CLAVE_STORAGE);
      if (!json) return [];
      const datos = JSON.parse(json);
      if (!Array.isArray(datos)) throw new Error('Formato inesperado');
      // Rehidrata objetos planos → instancias de Tren, descartando los corruptos
      return datos.map(Tren.desdeObjeto).filter(Boolean);
    } catch (e) {
      console.warn('Datos de LocalStorage no válidos; se reinicia la lista.', e);
      try { localStorage.removeItem(TrenStore.CLAVE_STORAGE); } catch { /* sin acceso */ }
      return [];
    }
  }
}
