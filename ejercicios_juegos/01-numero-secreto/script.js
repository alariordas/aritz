'use strict';

var DIGITOS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
var TIEMPO_INICIAL = 60;
var MAX_INTENTOS = 6;
var PENALIZACION = 5;
var STORAGE_KEY = 'mini-juego-numero-secreto-v1';

var numeroSecreto = [];
var intentosRestantes = MAX_INTENTOS;
var tiempoRestante = TIEMPO_INICIAL;
var temporizador = null;
var partidaActiva = false;

function generarNumeroSecreto(azar = Math.random) {
  var disponibles = DIGITOS.slice();
  var codigo = [];
  while (codigo.length < 4) {
    var idx = Math.floor(azar() * disponibles.length);
    codigo.push(disponibles[idx]);
    disponibles.splice(idx, 1);
  }
  return codigo;
}

function comprobarCombinacion(secreto, intento) {
  var correctos = 0;
  var descolocados = 0;
  for (var i = 0; i < 4; i++) {
    if (secreto[i] === intento[i]) {
      correctos++;
    } else if (secreto.indexOf(intento[i]) !== -1) {
      descolocados++;
    }
  }
  return { correctos: correctos, descolocados: descolocados };
}

function combinacionValida(texto) {
  if (texto.length !== 4) return false;
  var vistos = {};
  for (var i = 0; i < texto.length; i++) {
    var c = texto[i];
    if (DIGITOS.indexOf(c) === -1 || vistos[c]) return false;
    vistos[c] = true;
  }
  return true;
}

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
    el('guess-input').disabled = true;
    el('check-button').disabled = true;
    actualizarEstadisticas(resultado);
    if (resultado === 'victoria') {
      el('message').textContent = '¡Victoria! Descubriste ' + numeroSecreto.join('');
    } else if (resultado === 'tiempo') {
      el('message').textContent = 'Tiempo agotado. Era ' + numeroSecreto.join('');
    } else {
      el('message').textContent = 'Sin intentos. Era ' + numeroSecreto.join('');
    }
  }

  function registrarIntento(intento, pistas) {
    var fila = document.createElement('div');
    fila.className = 'row';
    fila.textContent = '#' + (MAX_INTENTOS - intentosRestantes) + '  ' + intento.join('') +
      '   | Exactos: ' + pistas.correctos + ' · Descolocados: ' + pistas.descolocados;
    el('history').prepend(fila);
  }

  function comprobarIntento() {
    if (!partidaActiva) return;
    var val = el('guess-input').value.trim();
    if (!combinacionValida(val)) {
      el('message').textContent = 'Introduce 4 dígitos distintos (0-9).';
      return;
    }
    var intento = val.split('');
    var pistas = comprobarCombinacion(numeroSecreto, intento);
    intentosRestantes--;
    registrarIntento(intento, pistas);
    mostrarIntentos();
    el('guess-input').value = '';

    if (pistas.correctos === 4) {
      finalizarPartida('victoria');
      return;
    }
    // Penalización de tiempo por intento incorrecto
    tiempoRestante = Math.max(0, tiempoRestante - PENALIZACION);
    mostrarTiempo();
    if (tiempoRestante === 0) {
      finalizarPartida('tiempo');
      return;
    }
    if (intentosRestantes <= 0) {
      finalizarPartida('intentos');
      return;
    }
    el('message').textContent = 'Incorrecto (-' + PENALIZACION + 's). ¡Sigue intentando!';
  }

  function iniciarPartida() {
    numeroSecreto = generarNumeroSecreto();
    intentosRestantes = MAX_INTENTOS;
    tiempoRestante = TIEMPO_INICIAL;
    partidaActiva = true;
    el('history').innerHTML = '';
    el('guess-input').disabled = false;
    el('check-button').disabled = false;
    el('guess-input').value = '';
    el('guess-input').focus();
    el('message').textContent = 'Introduce 4 dígitos distintos.';
    mostrarTiempo();
    mostrarIntentos();
    iniciarTemporizador();
  }

  el('start-button').addEventListener('click', iniciarPartida);
  el('check-button').addEventListener('click', comprobarIntento);
  pintarEstadisticas();
  mostrarTiempo();
  mostrarIntentos();
}
