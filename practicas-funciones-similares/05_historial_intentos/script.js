var MAX_INTENTOS = 8;
var intentosRestantes = MAX_INTENTOS;
var ejemplos = [
  { intento: ['rojo', 'azul', 'verde', 'amarillo'], pistas: { correctos: 4, descolocados: 0 } },
  { intento: ['rojo', 'azul', 'verde', 'morado'], pistas: { correctos: 3, descolocados: 0 } },
  { intento: ['azul', 'rojo', 'verde', 'amarillo'], pistas: { correctos: 2, descolocados: 2 } },
  { intento: ['morado', 'naranja', 'rojo', 'azul'], pistas: { correctos: 0, descolocados: 2 } }
];
var siguienteEjemplo = 0;

function mostrarIntentos() {
  var usados = MAX_INTENTOS - intentosRestantes;
  document.getElementById('contador').textContent = usados + ' / ' + MAX_INTENTOS;
}

function registrarIntento(intento, pistas) {
  var historial = document.getElementById('historial');
  var fila = document.createElement('div');
  fila.className = 'history-row';

  var numero = document.createElement('span');
  numero.className = 'row-number';
  numero.textContent = MAX_INTENTOS - intentosRestantes;
  fila.appendChild(numero);

  var zonaCodigo = document.createElement('div');
  zonaCodigo.className = 'row-code';
  var i = 0;
  while (i < intento.length) {
    var puntoColor = document.createElement('span');
    puntoColor.className = 'code-dot';
    puntoColor.setAttribute('data-color', intento[i]);
    zonaCodigo.appendChild(puntoColor);
    i = i + 1;
  }
  fila.appendChild(zonaCodigo);

  var zonaPistas = document.createElement('div');
  zonaPistas.className = 'feedback';
  var contador = 0;
  while (contador < 4) {
    var puntoPista = document.createElement('span');
    puntoPista.className = 'feedback-dot';
    if (contador < pistas.correctos) {
      puntoPista.classList.add('exact');
    } else if (contador < pistas.correctos + pistas.descolocados) {
      puntoPista.classList.add('misplaced');
    }
    zonaPistas.appendChild(puntoPista);
    contador = contador + 1;
  }
  fila.appendChild(zonaPistas);

  historial.insertBefore(fila, historial.firstChild);
}

document.getElementById('botonAnadir').addEventListener('click', function () {
  if (intentosRestantes <= 0) {
    return;
  }
  var ejemplo = ejemplos[siguienteEjemplo];
  intentosRestantes = intentosRestantes - 1;
  registrarIntento(ejemplo.intento, ejemplo.pistas);
  mostrarIntentos();
  siguienteEjemplo = siguienteEjemplo + 1;
  if (siguienteEjemplo >= ejemplos.length) {
    siguienteEjemplo = 0;
  }
});

mostrarIntentos();
