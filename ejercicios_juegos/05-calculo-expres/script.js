'use strict';

var TIEMPO_INICIAL = 45;
var MAX_INTENTOS = 3;
var META_ACIERTOS = 5;
var PENALIZACION = 5;
var STORAGE_KEY = 'mini-juego-calculo-v1';

var operacionActual = null;
var aciertos = 0;
var intentosRestantes = MAX_INTENTOS;
var tiempoRestante = TIEMPO_INICIAL;
var temporizador = null;
var partidaActiva = false;

function generarOperacion() {
  var ops = ['+', '-', '*'];
  var op = ops[Math.floor(Math.random() * ops.length)];
  var a = Math.floor(Math.random() * 12) + 2;
  var b = Math.floor(Math.random() * 12) + 2;
  if (op === '-' && b > a) { var t = a; a = b; b = t; }
  var resultado = op === '+' ? a + b : (op === '-' ? a - b : a * b);
  return { texto: a + ' ' + op + ' ' + b, resultado: resultado };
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
    el('score-display').textContent = aciertos;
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
    el('answer-input').disabled = true;
    el('check-button').disabled = true;
    actualizarEstadisticas(resultado);
    if (resultado === 'victoria') {
      el('question-display').textContent = '¡Superado!';
      el('message').textContent = '¡Has ganado completando las ' + META_ACIERTOS + ' operaciones!';
    } else if (resultado === 'tiempo') {
      el('question-display').textContent = 'Tiempo agotado';
      el('message').textContent = 'Aciertos logrados: ' + aciertos + '/' + META_ACIERTOS;
    } else {
      el('question-display').textContent = 'Sin vidas';
      el('message').textContent = 'Has agotado tus intentos.';
    }
  }

  function siguienteOperacion() {
    operacionActual = generarOperacion();
    el('question-display').textContent = operacionActual.texto + ' = ?';
    el('answer-input').value = '';
    el('answer-input').focus();
  }

  function comprobarRespuesta() {
    if (!partidaActiva || !operacionActual) return;
    var val = Number(el('answer-input').value);
    var row = document.createElement('div');
    row.className = 'row';

    if (val === operacionActual.resultado) {
      aciertos++;
      row.textContent = '✅ ' + operacionActual.texto + ' = ' + val;
      el('history').prepend(row);
      mostrarIntentos();
      if (aciertos >= META_ACIERTOS) return finalizarPartida('victoria');
      el('message').textContent = '¡Correcto! (' + aciertos + '/' + META_ACIERTOS + ')';
      siguienteOperacion();
    } else {
      intentosRestantes--;
      tiempoRestante = Math.max(0, tiempoRestante - PENALIZACION);
      row.textContent = '❌ ' + operacionActual.texto + ' ≠ ' + val + ' (-' + PENALIZACION + 's)';
      el('history').prepend(row);
      mostrarTiempo();
      mostrarIntentos();
      if (tiempoRestante === 0) return finalizarPartida('tiempo');
      if (intentosRestantes <= 0) return finalizarPartida('intentos');
      el('message').textContent = 'Fallaste (-' + PENALIZACION + 's). Intenta de nuevo.';
    }
  }

  function iniciarPartida() {
    aciertos = 0;
    intentosRestantes = MAX_INTENTOS;
    tiempoRestante = TIEMPO_INICIAL;
    partidaActiva = true;
    el('history').innerHTML = '';
    el('answer-input').disabled = false;
    el('check-button').disabled = false;
    el('message').textContent = 'Resuelve las operaciones (0/' + META_ACIERTOS + ').';
    mostrarTiempo();
    mostrarIntentos();
    siguienteOperacion();
    iniciarTemporizador();
  }

  el('start-button').addEventListener('click', iniciarPartida);
  el('check-button').addEventListener('click', comprobarRespuesta);
  pintarEstadisticas();
  mostrarTiempo();
  mostrarIntentos();
}
