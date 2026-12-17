var TIEMPO_INICIAL = 90;
var tiempoRestante = TIEMPO_INICIAL;
var temporizador = null;

function mostrarTiempo() {
  var minutos = Math.floor(tiempoRestante / 60);
  var segundos = tiempoRestante % 60;
  var textoMinutos = minutos < 10 ? '0' + minutos : '' + minutos;
  var textoSegundos = segundos < 10 ? '0' + segundos : '' + segundos;
  document.getElementById('reloj').textContent = textoMinutos + ':' + textoSegundos;
  var porcentaje = (tiempoRestante / TIEMPO_INICIAL) * 100;
  document.getElementById('progreso').style.width = porcentaje + '%';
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
    tiempoRestante = tiempoRestante - 1;
    if (tiempoRestante < 0) {
      tiempoRestante = 0;
    }
    mostrarTiempo();
    if (tiempoRestante === 0) {
      detenerTemporizador();
    }
  }, 1000);
}

document.getElementById('botonIniciar').addEventListener('click', function () {
  if (tiempoRestante === 0) {
    tiempoRestante = TIEMPO_INICIAL;
    mostrarTiempo();
  }
  iniciarTemporizador();
});

document.getElementById('botonParar').addEventListener('click', function () {
  detenerTemporizador();
});

mostrarTiempo();
