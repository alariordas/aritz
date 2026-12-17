'use strict';

var COLORES = ['rojo', 'azul', 'verde', 'amarillo', 'morado', 'naranja'];
var TIEMPO_INICIAL = 50;
var MAX_INTENTOS = 8;
var STORAGE_KEY = 'fp-juego-simon-v1';

var codigoSecreto = [];
var pasoActual = 0;
var intentosRestantes = MAX_INTENTOS;
var tiempoRestante = TIEMPO_INICIAL;
var temporizador = null;
var partidaActiva = false;
var puedePulsar = false;

function obtenerElemento(id) { return document.getElementById(id); }

function generarCodigo() {
  var copia = COLORES.slice();
  var res = [];
  while (res.length < 4) {
    res.push(copia.splice(Math.floor(Math.random() * copia.length), 1)[0]);
  }
  return res;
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

function iniciarPartida() {
  codigoSecreto = generarCodigo();
  pasoActual = 0;
  intentosRestantes = MAX_INTENTOS;
  tiempoRestante = TIEMPO_INICIAL;
  partidaActiva = true;
  puedePulsar = false;
  obtenerElemento('history').innerHTML = '';
  obtenerElemento('status-badge').textContent = 'MEMORIZA';
  obtenerElemento('selection-help').textContent = 'Memoriza el orden de los 4 colores...';
  obtenerElemento('result-modal').hidden = true;
  mostrarTiempo();
  mostrarIntentos();

  var box = obtenerElemento('preview-box');
  box.innerHTML = '';
  codigoSecreto.forEach(function (c) {
    var dot = document.createElement('span');
    dot.className = 'code-dot';
    dot.setAttribute('data-color', c);
    box.appendChild(dot);
  });

  document.querySelectorAll('.choice').forEach(function (b) { b.disabled = true; });
  setTimeout(function () {
    if (!partidaActiva) return;
    box.innerHTML = '<span style="color:#9aaac1;font-size:.9rem;">? ? ? ?</span>';
    puedePulsar = true;
    obtenerElemento('status-badge').textContent = 'EN CURSO';
    obtenerElemento('selection-help').textContent = 'Pulsa los 4 colores en el orden correcto.';
    document.querySelectorAll('.choice').forEach(function (b) { b.disabled = false; });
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
  }, 2800);
}

document.querySelectorAll('.choice').forEach(function (b) {
  b.addEventListener('click', function () {
    if (!partidaActiva || !puedePulsar) return;
    var color = b.dataset.color;
    if (color === codigoSecreto[pasoActual]) {
      pasoActual++;
      obtenerElemento('selection-help').textContent = '¡Bien! Llevas ' + pasoActual + ' / 4 correctos.';
      if (pasoActual === 4) {
        finalizarPartida('victoria');
      }
    } else {
      intentosRestantes--;
      pasoActual = 0;
      mostrarIntentos();
      var row = document.createElement('div');
      row.className = 'row';
      row.textContent = 'Fallaste pulsando ' + color + ' · Vuelve desde el principio';
      obtenerElemento('history').prepend(row);
      if (intentosRestantes <= 0) {
        finalizarPartida('intentos');
      } else {
        obtenerElemento('selection-help').textContent = 'Incorrecto. Empieza otra vez desde el color 1.';
      }
    }
  });
});

obtenerElemento('start-button').addEventListener('click', iniciarPartida);
obtenerElemento('play-again-button').addEventListener('click', iniciarPartida);
pintarEstadisticas();
