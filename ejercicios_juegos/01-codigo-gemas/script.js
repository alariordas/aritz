'use strict';

var COLORES = ['rojo', 'azul', 'verde', 'amarillo', 'morado', 'naranja'];
var TIEMPO_INICIAL = 60;
var MAX_INTENTOS = 8;
var STORAGE_KEY = 'fp-juego-gemas-v1';

var codigoSecreto = [];
var seleccionActual = [null, null, null, null];
var posicionSeleccionada = null;
var intentosRestantes = MAX_INTENTOS;
var tiempoRestante = TIEMPO_INICIAL;
var temporizador = null;
var partidaActiva = false;

function obtenerElemento(id) { return document.getElementById(id); }

function generarCodigo() {
  var copia = COLORES.slice();
  var res = [];
  while (res.length < 4) {
    var i = Math.floor(Math.random() * copia.length);
    res.push(copia.splice(i, 1)[0]);
  }
  return res;
}

function comprobarCombinacion(secreto, intento) {
  var correctos = 0, descolocados = 0;
  for (var i = 0; i < 4; i++) {
    if (secreto[i] === intento[i]) correctos++;
    else if (secreto.indexOf(intento[i]) !== -1) descolocados++;
  }
  return { correctos: correctos, descolocados: descolocados };
}

function pintarEstadisticas() {
  var s = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"jugadas":0,"ganadas":0}');
  obtenerElemento('stats-played').textContent = s.jugadas;
  obtenerElemento('stats-won').textContent = s.ganadas;
}

function actualizarEstadisticas(resultado) {
  var s = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"jugadas":0,"ganadas":0}');
  s.jugadas++;
  if (resultado === 'victoria') s.ganadas++;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  pintarEstadisticas();
}

function detenerTemporizador() {
  if (temporizador !== null) {
    clearInterval(temporizador);
    temporizador = null;
  }
}

function mostrarTiempo() {
  var m = Math.floor(tiempoRestante / 60);
  var s = tiempoRestante % 60;
  obtenerElemento('time-display').textContent = m + ':' + (s < 10 ? '0' : '') + s;
}

function mostrarIntentos() {
  obtenerElemento('attempts-display').textContent = intentosRestantes + ' / ' + MAX_INTENTOS;
}

function finalizarPartida(resultado) {
  if (partidaActiva === false) {
    return;
  }
  partidaActiva = false;
  detenerTemporizador();
  actualizarEstadisticas(resultado);
  var icono = obtenerElemento('result-icon');
  var titulo = obtenerElemento('result-title');
  var mensaje = obtenerElemento('result-message');
  if (resultado === 'victoria') {
    icono.textContent = '✦';
    titulo.textContent = '¡Has ganado!';
    mensaje.textContent = 'Has descubierto el código secreto.';
  } else if (resultado === 'tiempo') {
    icono.textContent = '⌛';
    titulo.textContent = '¡Se acabó el tiempo!';
    mensaje.textContent = 'El tiempo ha llegado a cero.';
  } else {
    icono.textContent = '✕';
    titulo.textContent = 'Sin intentos';
    mensaje.textContent = 'Has agotado los ocho intentos.';
  }
  var revelado = obtenerElemento('reveal-code');
  revelado.innerHTML = '';
  var posicion = 0;
  while (posicion < codigoSecreto.length) {
    var punto = document.createElement('span');
    punto.className = 'code-dot';
    punto.setAttribute('data-color', codigoSecreto[posicion]);
    revelado.appendChild(punto);
    posicion = posicion + 1;
  }
  obtenerElemento('status-badge').textContent = 'FINALIZADA';
  obtenerElemento('selection-help').textContent = 'La partida ha terminado.';
  obtenerElemento('result-modal').hidden = false;
}

function combinacionValida() {
  return seleccionActual.every(Boolean) && new Set(seleccionActual).size === 4;
}

function actualizarUI() {
  document.querySelectorAll('.slot').forEach(function (b, i) {
    b.classList.toggle('selected', i === posicionSeleccionada);
    if (seleccionActual[i]) {
      b.classList.add('filled');
      b.textContent = '';
      b.style.background = '';
      b.setAttribute('data-color', seleccionActual[i]);
      b.classList.add('code-dot');
    } else {
      b.classList.remove('filled', 'code-dot');
      b.removeAttribute('data-color');
      b.textContent = i + 1;
    }
  });
  obtenerElemento('check-button').disabled = !(partidaActiva && combinacionValida());
}

function iniciarPartida() {
  codigoSecreto = generarCodigo();
  seleccionActual = [null, null, null, null];
  posicionSeleccionada = null;
  intentosRestantes = MAX_INTENTOS;
  tiempoRestante = TIEMPO_INICIAL;
  partidaActiva = true;
  document.querySelectorAll('.slot, .choice').forEach(function (b) { b.disabled = false; });
  obtenerElemento('history').innerHTML = '';
  obtenerElemento('status-badge').textContent = 'EN CURSO';
  obtenerElemento('selection-help').textContent = 'Selecciona una posición y un color distinto.';
  obtenerElemento('result-modal').hidden = true;
  actualizarUI();
  mostrarTiempo();
  mostrarIntentos();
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

document.querySelectorAll('.slot').forEach(function (b) {
  b.addEventListener('click', function () {
    if (!partidaActiva) return;
    posicionSeleccionada = Number(b.dataset.pos);
    actualizarUI();
  });
});

document.querySelectorAll('.choice').forEach(function (b) {
  b.addEventListener('click', function () {
    if (!partidaActiva || posicionSeleccionada === null) return;
    seleccionActual[posicionSeleccionada] = b.dataset.color;
    actualizarUI();
  });
});

obtenerElemento('check-button').addEventListener('click', function () {
  if (!partidaActiva || !combinacionValida()) return;
  var p = comprobarCombinacion(codigoSecreto, seleccionActual);
  intentosRestantes--;
  var row = document.createElement('div');
  row.className = 'row';
  row.textContent = '#' + (MAX_INTENTOS - intentosRestantes) + ' ' + seleccionActual.join(', ') +
    ' | Exactos: ' + p.correctos + ' · Descolocados: ' + p.descolocados;
  obtenerElemento('history').prepend(row);
  mostrarIntentos();
  if (p.correctos === 4) return finalizarPartida('victoria');
  if (intentosRestantes <= 0) return finalizarPartida('intentos');
  seleccionActual = [null, null, null, null];
  posicionSeleccionada = null;
  actualizarUI();
});

obtenerElemento('start-button').addEventListener('click', iniciarPartida);
obtenerElemento('play-again-button').addEventListener('click', iniciarPartida);
pintarEstadisticas();
