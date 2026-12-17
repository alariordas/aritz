'use strict';

var PARES = [
  ['🐶', '🐺'], ['🍎', '🍅'], ['⚽', '🏀'], ['🌙', '🌛'], ['⭐', '🌟'], ['😄', '😃']
];
var TIEMPO_INICIAL = 35;
var MAX_INTENTOS = 3;
var META_RONDAS = 5;
var PENALIZACION = 5;
var STORAGE_KEY = 'mini-juego-intruso-v1';

var rondaActual = 0;
var intentosRestantes = MAX_INTENTOS;
var tiempoRestante = TIEMPO_INICIAL;
var temporizador = null;
var partidaActiva = false;

if (typeof document !== 'undefined') {
  var el = function (id) { return document.getElementById(id); };

  function pintarEstadisticas() {
    var raw = localStorage.getItem(STORAGE_KEY);
    var stats = raw ? JSON.parse(raw) : { jugadas: 0, ganadas: 0 };
    el('stats-played').textContent = stats.jugadas;
    el('stats-won').textContent = stats.ganadas;
  }

  function actualizarEstadisticas(resultado) {
    var raw = localStorage.getItem(STORAGE_KEY);
    var stats = raw ? JSON.parse(raw) : { jugadas: 0, ganadas: 0 };
    stats.jugadas++;
    if (resultado === 'victoria') stats.ganadas++;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    pintarEstadisticas();
  }

  function mostrarTiempo() {
    var m = Math.floor(tiempoRestante / 60);
    var s = tiempoRestante % 60;
    el('time-display').textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    el('time-progress').style.width = (tiempoRestante / TIEMPO_INICIAL * 100) + '%';
  }

  function mostrarIntentos() {
    el('attempts-display').textContent = intentosRestantes + ' / ' + MAX_INTENTOS;
    el('round-display').textContent = rondaActual;
  }

  function detenerTemporizador() {
    if (temporizador !== null) {
      clearInterval(temporizador);
      temporizador = null;
    }
  }

  function iniciarTemporizador() {
    detenerTemporizador();
    temporizador = setInterval(function () {
      tiempoRestante--;
      if (tiempoRestante <= 0) {
        tiempoRestante = 0;
        mostrarTiempo();
        finalizarPartida('tiempo');
        return;
      }
      mostrarTiempo();
    }, 1000);
  }

  function finalizarPartida(resultado) {
    if (!partidaActiva) return;
    partidaActiva = false;
    detenerTemporizador();
    actualizarEstadisticas(resultado);
    Array.from(el('grid').children).forEach(function (b) { b.disabled = true; });
    if (resultado === 'victoria') {
      el('message').textContent = '¡Victoria! Encontraste los ' + META_RONDAS + ' intrusos.';
    } else if (resultado === 'tiempo') {
      el('message').textContent = 'Se acabó el tiempo. Rondas: ' + rondaActual + '/' + META_RONDAS;
    } else {
      el('message').textContent = 'Sin intentos. Rondas: ' + rondaActual + '/' + META_RONDAS;
    }
  }

  function crearTablero() {
    var grid = el('grid');
    grid.innerHTML = '';
    var par = PARES[Math.floor(Math.random() * PARES.length)];
    var normal = par[0];
    var intruso = par[1];
    var total = 16;
    var posIntruso = Math.floor(Math.random() * total);

    for (var i = 0; i < total; i++) {
      var btn = document.createElement('button');
      btn.className = 'tile';
      btn.textContent = (i === posIntruso) ? intruso : normal;
      btn.dataset.intruso = (i === posIntruso) ? '1' : '0';
      btn.addEventListener('click', function () {
        if (!partidaActiva) return;
        if (this.dataset.intruso === '1') {
          rondaActual++;
          mostrarIntentos();
          if (rondaActual >= META_RONDAS) return finalizarPartida('victoria');
          el('message').textContent = '¡Bien! Siguiente ronda (' + rondaActual + '/' + META_RONDAS + ').';
          crearTablero();
        } else {
          intentosRestantes--;
          tiempoRestante = Math.max(0, tiempoRestante - PENALIZACION);
          mostrarTiempo();
          mostrarIntentos();
          if (tiempoRestante === 0) return finalizarPartida('tiempo');
          if (intentosRestantes <= 0) return finalizarPartida('intentos');
          el('message').textContent = 'Ese no era (-' + PENALIZACION + 's). ¡Sigue buscando!';
        }
      });
      grid.appendChild(btn);
    }
  }

  function iniciarPartida() {
    rondaActual = 0;
    intentosRestantes = MAX_INTENTOS;
    tiempoRestante = TIEMPO_INICIAL;
    partidaActiva = true;
    el('message').textContent = 'Encuentra el intruso (0/' + META_RONDAS + ').';
    mostrarTiempo();
    mostrarIntentos();
    crearTablero();
    iniciarTemporizador();
  }

  el('start-button').addEventListener('click', iniciarPartida);
  pintarEstadisticas();
  mostrarTiempo();
  mostrarIntentos();
}
