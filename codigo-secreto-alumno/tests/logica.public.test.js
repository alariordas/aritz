const { test } = require('node:test');
const assert = require('node:assert/strict');
const { COLORES, generarCodigo, comprobarCombinacion } = require('../script.js');

test('generarCodigo: cuatro colores permitidos sin repeticiones', () => {
  const codigo = generarCodigo(() => 0);
  assert.ok(Array.isArray(codigo));
  assert.equal(codigo.length, 4);
  assert.equal(new Set(codigo).size, 4);
  assert.ok(codigo.every(color => COLORES.includes(color)));
});

test('comprobarCombinacion: cuatro coincidencias exactas', () => {
  assert.deepEqual(comprobarCombinacion(
    ['rojo', 'azul', 'verde', 'amarillo'],
    ['rojo', 'azul', 'verde', 'amarillo']
  ), { correctos: 4, descolocados: 0 });
});

test('comprobarCombinacion: mezcla de coincidencias', () => {
  assert.deepEqual(comprobarCombinacion(
    ['rojo', 'azul', 'verde', 'amarillo'],
    ['rojo', 'verde', 'amarillo', 'morado']
  ), { correctos: 1, descolocados: 2 });
});
