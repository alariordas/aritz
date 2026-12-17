var CLAVE = 'practica-estadisticas-localstorage-v1';

function pintarEstadisticas() {
  var jugadas = 0;
  var ganadas = 0;
  var guardado = localStorage.getItem(CLAVE);
  if (guardado !== null) {
    var datos = JSON.parse(guardado);
    jugadas = datos.jugadas;
    ganadas = datos.ganadas;
  }
  document.getElementById('stats-jugadas').textContent = jugadas;
  document.getElementById('stats-ganadas').textContent = ganadas;
}

function actualizarEstadisticas(resultado) {
  var jugadas = 0;
  var ganadas = 0;
  var guardado = localStorage.getItem(CLAVE);
  if (guardado !== null) {
    var datos = JSON.parse(guardado);
    jugadas = datos.jugadas;
    ganadas = datos.ganadas;
  }
  jugadas = jugadas + 1;
  if (resultado === 'victoria') {
    ganadas = ganadas + 1;
  }
  localStorage.setItem(CLAVE, JSON.stringify({ jugadas: jugadas, ganadas: ganadas }));
  pintarEstadisticas();
}

document.getElementById('botonGanar').addEventListener('click', function () {
  actualizarEstadisticas('victoria');
});

document.getElementById('botonPerder').addEventListener('click', function () {
  actualizarEstadisticas('derrota');
});

document.getElementById('botonBorrar').addEventListener('click', function () {
  localStorage.removeItem(CLAVE);
  pintarEstadisticas();
});

pintarEstadisticas();
