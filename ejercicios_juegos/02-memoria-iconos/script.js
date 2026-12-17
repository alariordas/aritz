'use strict';

var SIMBOLOS = ['★', '●', '▲', '■', '♦'];
var TIEMPO_INICIAL = 45;
var MAX_INTENTOS = 5;
var PENALIZACION = 5;
var STORAGE_KEY = 'mini-juego-memoria-simbolos-v1';

var codigoSecreto = [];
var seleccionActual = [null, null, null];
var posicionSeleccionada = null;
var intentosRestantes = MAX_INTENTOS;
var tiempoRestante = TIEMPO_INICIAL;
var temporizador = null;
var partidaActiva = false;

function generarSecuencia(azar = Math.random) {
  var disponibles = SIMBOLOS.slice();
  var res = [];
  while (res.length < 3) {
    var idx = Math.floor(azar() * disponibles.length);
    res.push(disponibles[idx]);
    disponibles.splice(idx, 1);
  }
  return res;
}

function comprobarCombinacion(secreto, intento) {
  var correctos = 0;
  var descolocados = 0;
  for (var i = 0; i < 3; i++) {
    if (secreto[i] === intento[i]) correctos++;
    else if (secreto.indexOf(intento[i]) !== -1) descolocados++;
  }
  return { correctos: correctos, descolocados: descolocados };
}

function combinacionValida() {
  var vistos = {};
  for (var i = 0; i < seleccionActual.length; i++) {
    var s = seleccionActual[i];
    if (!s || vistos[s]) return false;
    vistos[s] = true;
  }
  return true;
}

if (typeof document !== 'undefined') {
  var el = function (id) { return document.getElementById(id); };
  var slots = Array.from(document.querySelectorAll('.slot'));
  var choices = Array.from(document.querySelectorAll('.choice'));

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
  }

  function mostrarIntentos() {
    el('attempts-display').textContent = intentosRestantes + ' / ' + MAX_INTENTOS;
  }

  function actualizarSeleccion() {
    slots.forEach(function (btn, i) {
      btn.classList.toggle('selected', i === posicionSeleccionada);
      btn.textContent = seleccionActual[i] || '?';
    });
    el('check-button').disabled = !(partidaActiva && combinacionValida());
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
    el('check-button').disabled = true;
    el('message').textContent = (resultado === 'victoria' ? '¡Ganaste! ' : 'Fin (' + resultado + '). ') +
      'Secuencia: ' + codigoSecreto.join(' ');
  }

  function comprobarIntento() {
    if (!partidaActiva || !combinacionValida()) return;
    var pistas = comprobarCombinacion(codigoSecreto, seleccionActual);
    intentosRestantes--;
    var row = document.createElement('div');
    row.className = 'row';
    row.textContent = seleccionActual.join(' ') + '  →  Exactos: ' + pistas.correctos + ' | Descolocados: ' + pistas.descolocados;
    el('history').prepend(row);
    mostrarIntentos();

    if (pistas.correctos === 3) {
      finalizarPartida('victoria');
      return;
    }
    tiempoRestante = Math.max(0, tiempoRestante - PENALIZACION);
    mostrarTiempo();
    if (tiempoRestante === 0) return finalizarPartida('tiempo');
    if (intentosRestantes <= 0) return finalizarPartida('intentos');

    seleccionActual = [null, null, null];
    posicionSeleccionada = null;
    actualizarSeleccion();
    el('message').textContent = 'Incorrecto (-' + PENALIZACION + 's). Vuelve a elegir.';
  }

  function iniciarPartida() {
    codigoSecreto = generarSecuencia();
    seleccionActual = [null, null, null];
    posicionSeleccionada = null;
    intentosRestantes = MAX_INTENTOS;
    tiempoRestante = TIEMPO_INICIAL;
    partidaActiva = true;
    el('history').innerHTML = '';
    el('message').textContent = 'Elige una casilla y luego un símbolo.';
    mostrarTiempo();
    mostrarIntentos();
    actualizarSeleccion();
    iniciarTemporizador();
  }

  slots.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!partidaActiva) return;
      posicionSeleccionada = Number(btn.dataset.position);
      actualizarSeleccion();
    });
  });

  choices.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!partidaActiva || posicionSeleccionada === null) return;
      seleccionActual[posicionSeleccionada] = btn.dataset.symbol;
      actualizarSeleccion();
    });
  });

  el('start-button').addEventListener('click', iniciarPartida);
  el('check-button').addEventListener('click', comprobarIntento);
  pintarEstadisticas();
  mostrarTiempo();
  mostrarIntentos();
  actualizarSeleccion();
}
