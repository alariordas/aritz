var COLORES = ['rojo', 'azul', 'verde', 'amarillo', 'morado', 'naranja'];
var seleccionActual = [null, null, null, null];
var posicionSeleccionada = null;
var partidaActiva = true;
var botonesPosicion = document.querySelectorAll('.slot');
var botonesColor = document.querySelectorAll('.color-choice');

function combinacionValida() {
  var i = 0;
  while (i < 4) {
    if (COLORES.indexOf(seleccionActual[i]) === -1) {
      return false;
    }
    var j = i + 1;
    while (j < 4) {
      if (seleccionActual[i] === seleccionActual[j]) {
        return false;
      }
      j = j + 1;
    }
    i = i + 1;
  }
  return true;
}

function actualizarSeleccion() {
  var i = 0;
  while (i < botonesPosicion.length) {
    var boton = botonesPosicion[i];
    if (i === posicionSeleccionada) {
      boton.classList.add('selected');
    } else {
      boton.classList.remove('selected');
    }
    if (seleccionActual[i] === null) {
      boton.classList.remove('filled');
      boton.removeAttribute('data-value');
    } else {
      boton.classList.add('filled');
      boton.setAttribute('data-value', seleccionActual[i]);
    }
    i = i + 1;
  }
  var ayuda = document.getElementById('ayuda');
  if (partidaActiva === false) {
    ayuda.textContent = 'La partida está finalizada.';
  } else if (combinacionValida() === true) {
    ayuda.textContent = 'Combinación completa y válida.';
  } else {
    ayuda.textContent = 'Selecciona una posición y después un color.';
  }
}

function seleccionarPosicion(posicion) {
  if (partidaActiva === false) {
    return;
  }
  posicionSeleccionada = posicion;
  actualizarSeleccion();
}

function seleccionarColor(color) {
  if (partidaActiva === false) {
    return;
  }
  if (posicionSeleccionada === null) {
    return;
  }
  seleccionActual[posicionSeleccionada] = color;
  actualizarSeleccion();
}

function finalizarPartida(resultado) {
  if (partidaActiva === false) {
    return;
  }
  partidaActiva = false;
  document.getElementById('estado').textContent = 'FINALIZADA';
  var i = 0;
  while (i < botonesPosicion.length) {
    botonesPosicion[i].disabled = true;
    i = i + 1;
  }
  var j = 0;
  while (j < botonesColor.length) {
    botonesColor[j].disabled = true;
    j = j + 1;
  }
  document.getElementById('ayuda').textContent = 'Resultado: ' + resultado;
}

function iniciarPartida() {
  partidaActiva = true;
  seleccionActual = [null, null, null, null];
  posicionSeleccionada = null;
  document.getElementById('estado').textContent = 'EN CURSO';
  var i = 0;
  while (i < botonesPosicion.length) {
    botonesPosicion[i].disabled = false;
    i = i + 1;
  }
  var j = 0;
  while (j < botonesColor.length) {
    botonesColor[j].disabled = false;
    j = j + 1;
  }
  actualizarSeleccion();
}

var i = 0;
while (i < botonesPosicion.length) {
  botonesPosicion[i].addEventListener('click', function () {
    seleccionarPosicion(Number(this.dataset.position));
  });
  i = i + 1;
}

var j = 0;
while (j < botonesColor.length) {
  botonesColor[j].addEventListener('click', function () {
    seleccionarColor(this.dataset.color);
  });
  j = j + 1;
}

document.getElementById('botonFinalizar').addEventListener('click', function () {
  finalizarPartida('ejemplo');
});

document.getElementById('botonReiniciar').addEventListener('click', function () {
  iniciarPartida();
});

actualizarSeleccion();
