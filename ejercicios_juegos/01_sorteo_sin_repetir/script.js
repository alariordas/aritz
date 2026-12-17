var COLORES = ['rojo', 'azul', 'verde', 'amarillo', 'morado', 'naranja'];
var COLORES_CSS = {
  rojo: '#e74c3c',
  azul: '#3498db',
  verde: '#27ae60',
  amarillo: '#f1c40f',
  morado: '#8e44ad',
  naranja: '#e67e22'
};

function generarCodigo(azar = Math.random) {
  var disponibles = COLORES.slice();
  var codigo = [];
  var i = 0;
  while (i < 4) {
    var indice = Math.floor(azar() * disponibles.length);
    codigo.push(disponibles[indice]);
    disponibles.splice(indice, 1);
    i = i + 1;
  }
  return codigo;
}

function pintarResultado(codigo) {
  var resultado = document.getElementById('resultado');
  resultado.innerHTML = '';
  var i = 0;
  while (i < codigo.length) {
    var color = codigo[i];
    var caja = document.createElement('span');
    caja.className = 'color';
    caja.textContent = color;
    caja.style.backgroundColor = COLORES_CSS[color];
    resultado.appendChild(caja);
    i = i + 1;
  }
}

document.getElementById('botonSorteo').addEventListener('click', function () {
  pintarResultado(generarCodigo());
});

pintarResultado(generarCodigo());
