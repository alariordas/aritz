var SECRETO = ['rojo', 'azul', 'verde', 'amarillo'];

function comprobarCombinacion(secreto, intento) {
  var correctos = 0;
  var descolocados = 0;
  var i = 0;
  while (i < 4) {
    if (secreto[i] === intento[i]) {
      correctos = correctos + 1;
    } else {
      var j = 0;
      var encontrado = false;
      while (j < 4) {
        if (secreto[j] === intento[i]) {
          encontrado = true;
        }
        j = j + 1;
      }
      if (encontrado === true) {
        descolocados = descolocados + 1;
      }
    }
    i = i + 1;
  }
  return { correctos: correctos, descolocados: descolocados };
}

function leerIntento() {
  var intento = [];
  intento.push(document.getElementById('pos0').value);
  intento.push(document.getElementById('pos1').value);
  intento.push(document.getElementById('pos2').value);
  intento.push(document.getElementById('pos3').value);
  return intento;
}

document.getElementById('botonComprobar').addEventListener('click', function () {
  var intento = leerIntento();
  var pistas = comprobarCombinacion(SECRETO, intento);
  document.getElementById('pistas').textContent = 'Correctos: ' + pistas.correctos + ' | Descolocados: ' + pistas.descolocados;
});
