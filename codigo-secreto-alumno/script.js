'use strict';

var COLORES = ['rojo', 'azul', 'verde', 'amarillo', 'morado', 'naranja'];
var TIEMPO_INICIAL = 90;
var MAX_INTENTOS = 8;
var PENALIZACION = 5;
var STORAGE_KEY = 'codigo-secreto-estadisticas-v1';

var codigoSecreto = [];
var seleccionActual = [null, null, null, null];
var posicionSeleccionada = null;
var intentosRestantes = MAX_INTENTOS;
var tiempoRestante = TIEMPO_INICIAL;
var temporizador = null;
var partidaActiva = false;

function generarCodigo(azar = Math.random) {
  var coloresDisponibles = [];
  var vuelta = 0;
  while (vuelta < COLORES.length) {
    coloresDisponibles.push(COLORES[vuelta]);
    vuelta = vuelta + 1;
  }
  var codigoNuevo = [];
  var contador = 0;
  while (contador < 4) {
    var numeroAleatorio = azar();
    var posicionElegida = Math.floor(numeroAleatorio * coloresDisponibles.length);
    var colorElegido = coloresDisponibles[posicionElegida];
    codigoNuevo.push(colorElegido);
    var listaRestante = [];
    var i = 0;
    while (i < coloresDisponibles.length) {
      if (i !== posicionElegida) {
        listaRestante.push(coloresDisponibles[i]);
      }
      i = i + 1;
    }
    coloresDisponibles = listaRestante;
    contador = contador + 1;
  }
  return codigoNuevo;
}

function comprobarCombinacion(secreto, intento) {
  var coincidenciasExactas = 0;
  var coloresDesplazados = 0;
  var posicion = 0;
  while (posicion < 4) {
    var colorSecreto = secreto[posicion];
    var colorIntento = intento[posicion];
    if (colorSecreto === colorIntento) {
      coincidenciasExactas = coincidenciasExactas + 1;
    } else {
      var otraPosicion = 0;
      var estaEnElSecreto = false;
      while (otraPosicion < 4) {
        if (secreto[otraPosicion] === colorIntento) {
          estaEnElSecreto = true;
        }
        otraPosicion = otraPosicion + 1;
      }
      if (estaEnElSecreto === true) {
        coloresDesplazados = coloresDesplazados + 1;
      }
    }
    posicion = posicion + 1;
  }
  var resultadoFinal = {
    correctos: coincidenciasExactas,
    descolocados: coloresDesplazados
  };
  return resultadoFinal;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { COLORES, generarCodigo, comprobarCombinacion };
}

if (typeof document !== 'undefined') {
  var obtenerElemento = function (identificador) {
    return document.getElementById(identificador);
  };
  var botonesPosicion = [];
  var listaSlots = document.querySelectorAll('.slot');
  var contadorSlots = 0;
  while (contadorSlots < listaSlots.length) {
    botonesPosicion.push(listaSlots[contadorSlots]);
    contadorSlots = contadorSlots + 1;
  }
  var botonesColor = [];
  var listaColores = document.querySelectorAll('.color-choice');
  var contadorColores = 0;
  while (contadorColores < listaColores.length) {
    botonesColor.push(listaColores[contadorColores]);
    contadorColores = contadorColores + 1;
  }

  function pintarEstadisticas() {
    var partidasJugadas = 0;
    var partidasGanadas = 0;
    var textoGuardado = localStorage.getItem(STORAGE_KEY);
    if (textoGuardado !== null) {
      var datosLeidos = JSON.parse(textoGuardado);
      partidasJugadas = datosLeidos.jugadas;
      partidasGanadas = datosLeidos.ganadas;
    }
    var elementoJugadas = obtenerElemento('stats-played');
    var elementoGanadas = obtenerElemento('stats-won');
    elementoJugadas.textContent = partidasJugadas;
    elementoGanadas.textContent = partidasGanadas;
  }

  function actualizarEstadisticas(resultado) {
    var numeroJugadas = 0;
    var numeroGanadas = 0;
    var textoGuardado = localStorage.getItem(STORAGE_KEY);
    if (textoGuardado !== null) {
      var datosViejos = JSON.parse(textoGuardado);
      numeroJugadas = datosViejos.jugadas;
      numeroGanadas = datosViejos.ganadas;
    }
    numeroJugadas = numeroJugadas + 1;
    if (resultado === 'victoria') {
      numeroGanadas = numeroGanadas + 1;
    }
    var datosNuevos = {
      jugadas: numeroJugadas,
      ganadas: numeroGanadas
    };
    var textoNuevo = JSON.stringify(datosNuevos);
    localStorage.setItem(STORAGE_KEY, textoNuevo);
  }

  function mostrarTiempo() {
    var minutos = Math.floor(tiempoRestante / 60);
    var segundos = tiempoRestante % 60;
    var textoMinutos = '' + minutos;
    var textoSegundos = '' + segundos;
    if (segundos < 10) {
      textoSegundos = '0' + segundos;
    }
    var textoReloj = textoMinutos + ':' + textoSegundos;
    var elementoReloj = obtenerElemento('time-display');
    elementoReloj.textContent = textoReloj;
    var porcentaje = (tiempoRestante / 90) * 100;
    var barraTiempo = obtenerElemento('time-progress');
    barraTiempo.style.width = porcentaje + '%';
  }

  function mostrarIntentos() {
    var intentosUsados = MAX_INTENTOS - intentosRestantes;
    var textoIntentos = intentosRestantes + ' / ' + MAX_INTENTOS;
    var textoUsados = intentosUsados + ' / ' + MAX_INTENTOS;
    obtenerElemento('attempts-display').textContent = textoIntentos;
    obtenerElemento('history-count').textContent = textoUsados;
  }

  function combinacionValida() {
    var esValida = true;
    var posicion = 0;
    while (posicion < 4) {
      var colorActual = seleccionActual[posicion];
      var colorEncontrado = false;
      var contador = 0;
      while (contador < COLORES.length) {
        if (COLORES[contador] === colorActual) {
          colorEncontrado = true;
        }
        contador = contador + 1;
      }
      if (colorEncontrado === false) {
        esValida = false;
      }
      posicion = posicion + 1;
    }
    return esValida;
  }

  function actualizarSeleccion() {
    var posicion = 0;
    while (posicion < botonesPosicion.length) {
      var botonPosicion = botonesPosicion[posicion];
      if (posicion === posicionSeleccionada) {
        botonPosicion.classList.add('selected');
      } else {
        botonPosicion.classList.remove('selected');
      }
      var colorDePosicion = seleccionActual[posicion];
      if (colorDePosicion === null) {
        botonPosicion.classList.remove('filled');
        botonPosicion.removeAttribute('data-value');
      } else {
        botonPosicion.classList.add('filled');
        botonPosicion.setAttribute('data-value', colorDePosicion);
      }
      posicion = posicion + 1;
    }
    var botonComprobar = obtenerElemento('check-button');
    if (partidaActiva === true && combinacionValida() === true) {
      botonComprobar.disabled = false;
    } else {
      botonComprobar.disabled = true;
    }
    var textoAyuda = obtenerElemento('selection-help');
    if (partidaActiva === false) {
      textoAyuda.textContent = 'Pulsa «Iniciar partida» para comenzar.';
    } else if (posicionSeleccionada === null) {
      textoAyuda.textContent = 'Selecciona una posición y después un color.';
    } else if (seleccionActual[posicionSeleccionada] === null) {
      textoAyuda.textContent = 'Elige un color para la posición seleccionada.';
    } else if (combinacionValida() === false) {
      textoAyuda.textContent = 'Los cuatro colores deben ser distintos.';
    } else {
      textoAyuda.textContent = 'La combinación es válida. Puedes comprobarla.';
    }
  }

  function seleccionarPosicion(posicion) {
    if (partidaActiva === false) {
      return;
    }
    if (posicion < 0 || posicion > 3) {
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
    var colorCorrecto = false;
    var i = 0;
    while (i < COLORES.length) {
      if (COLORES[i] === color) {
        colorCorrecto = true;
      }
      i = i + 1;
    }
    if (colorCorrecto === false) {
      return;
    }
    seleccionActual[posicionSeleccionada] = color;
    actualizarSeleccion();
  }

  function registrarIntento(intento, pistas) {
    var historial = obtenerElemento('history');
    var mensajeVacio = historial.querySelector('.empty-history');
    if (mensajeVacio !== null) {
      mensajeVacio.remove();
    }
    var fila = document.createElement('div');
    fila.className = 'history-row';
    var numeroIntento = document.createElement('span');
    numeroIntento.className = 'row-number';
    numeroIntento.textContent = MAX_INTENTOS - intentosRestantes;
    fila.appendChild(numeroIntento);
    var zonaCodigo = document.createElement('div');
    zonaCodigo.className = 'row-code';
    var i = 0;
    while (i < intento.length) {
      var puntoCodigo = document.createElement('span');
      puntoCodigo.className = 'code-dot';
      puntoCodigo.setAttribute('data-color', intento[i]);
      zonaCodigo.appendChild(puntoCodigo);
      i = i + 1;
    }
    fila.appendChild(zonaCodigo);
    var zonaPistas = document.createElement('div');
    zonaPistas.className = 'feedback';
    var contadorPistas = 0;
    while (contadorPistas < 4) {
      var puntoPista = document.createElement('span');
      puntoPista.className = 'feedback-dot';
      if (contadorPistas < pistas.correctos) {
        puntoPista.classList.add('exact');
      } else if (contadorPistas < pistas.correctos + pistas.descolocados) {
        puntoPista.classList.add('misplaced');
      }
      zonaPistas.appendChild(puntoPista);
      contadorPistas = contadorPistas + 1;
    }
    fila.appendChild(zonaPistas);
    historial.appendChild(fila);
  }

  function comprobarIntento() {
    if (partidaActiva === false) {
      return;
    }
    if (combinacionValida() === false) {
      return;
    }
    var intentoRealizado = [];
    var i = 0;
    while (i < seleccionActual.length) {
      intentoRealizado.push(seleccionActual[i]);
      i = i + 1;
    }
    var pistasObtenidas = comprobarCombinacion(codigoSecreto, intentoRealizado);
    var intentosAntes = intentosRestantes;
    intentosRestantes = intentosAntes - 1;
    registrarIntento(intentoRealizado, pistasObtenidas);
    mostrarIntentos();
    if (pistasObtenidas.correctos === 4) {
      finalizarPartida('victoria');
      return;
    }
    if (intentosRestantes <= 0) {
      finalizarPartida('intentos');
      return;
    }
    seleccionActual = [null, null, null, null];
    posicionSeleccionada = null;
  }

  function detenerTemporizador() {
    if (temporizador !== null) {
      clearInterval(temporizador);
      temporizador = null;
    }
  }

  function iniciarTemporizador() {
    temporizador = setInterval(function () {
      tiempoRestante = tiempoRestante - 1;
      if (tiempoRestante < 0) {
        tiempoRestante = 0;
      }
      mostrarTiempo();
    }, 1000);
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
    seleccionActual = [null, null, null, null];
    posicionSeleccionada = null;
    intentosRestantes = MAX_INTENTOS;
    tiempoRestante = TIEMPO_INICIAL;
    partidaActiva = true;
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
    obtenerElemento('status-badge').textContent = 'EN CURSO';
    obtenerElemento('result-modal').hidden = true;
    obtenerElemento('history').innerHTML = '';
    actualizarSeleccion();
    mostrarTiempo();
    mostrarIntentos();
    iniciarTemporizador();
  }

  botonesPosicion.forEach(function (botonPosicion) {
    botonPosicion.addEventListener('click', function () {
      seleccionarPosicion(Number(botonPosicion.dataset.position));
    });
  });
  botonesColor.forEach(function (botonColor) {
    botonColor.addEventListener('click', function () {
      seleccionarColor(botonColor.dataset.color);
    });
  });
  obtenerElemento('check-button').addEventListener('click', comprobarIntento);
  obtenerElemento('start-button').addEventListener('click', iniciarPartida);
  obtenerElemento('play-again-button').addEventListener('click', iniciarPartida);

  pintarEstadisticas();
  mostrarTiempo();
  mostrarIntentos();
  actualizarSeleccion();
}
