// Tests públicos del alumnado. No sustituyen a los tests de corrección.
// Ejecutar desde la carpeta examen con: node tests-alumno/run-tests.mjs

let total = 0;
let superados = 0;

function test(nombre, fn) {
  total++;
  try {
    fn();
    superados++;
    console.log(`  ✓ ${nombre}`);
  } catch (error) {
    console.log(`  ✗ ${nombre}`);
    console.log(`    ${error.message}`);
  }
}

function assert(condicion, mensaje) {
  if (!condicion) throw new Error(mensaje);
}

function iguales(actual, esperado, mensaje) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(esperado);
  if (a !== e) throw new Error(`${mensaje}\n    Esperado: ${e}\n    Recibido: ${a}`);
}

// El módulo contiene integración DOM. Este objeto mínimo permite importarlo en Node
// sin ejecutar la aplicación del navegador.
globalThis.document = {
  querySelector() {
    return {
      value: '', disabled: false, innerHTML: '', textContent: '', className: '',
      append() {}, addEventListener() {}
    };
  },
  createElement() {
    return {
      value: '', disabled: false, innerHTML: '', textContent: '', className: '',
      append() {}, addEventListener() {}
    };
  },
  addEventListener() {}
};

globalThis.localStorage = {
  getItem() { return null; }, setItem() {}, removeItem() {}
};

const modulo = await import('../script.js');
const {
  comprobarCompatibilidad,
  obtenerEspaciosCompatibles,
  EstrategiaMejorAjuste,
  EstrategiaMenorDistancia,
  crearPropuesta,
  AsignacionContext
} = modulo;

console.log('\nTESTS PÚBLICOS · GESTOR DE ESPACIOS\n');

console.log('1. comprobarCompatibilidad');
test('acepta una capacidad exactamente igual', () => {
  const actividad = { id: 1, asistentes: 20, franja: 'segunda', recursosNecesarios: ['Proyector'] };
  const espacio = { id: 2, capacidad: 20, franjasOcupadas: [], recursos: ['  proyector  '] };
  iguales(comprobarCompatibilidad(actividad, espacio),
    { compatible: true, mensaje: 'Espacio compatible' }, 'Resultado incorrecto');
});

test('devuelve primero el error de capacidad', () => {
  const actividad = { id: 1, asistentes: 30, franja: 'primera', recursosNecesarios: ['micrófono'] };
  const espacio = { id: 2, capacidad: 10, franjasOcupadas: ['primera'], recursos: [] };
  iguales(comprobarCompatibilidad(actividad, espacio),
    { compatible: false, mensaje: 'Capacidad insuficiente' }, 'No respeta el orden de validación');
});

test('informa de los recursos ausentes conservando texto y orden', () => {
  const actividad = { id: 1, asistentes: 10, franja: 'segunda', recursosNecesarios: ['Micrófono', 'Proyector'] };
  const espacio = { id: 2, capacidad: 20, franjasOcupadas: [], recursos: [] };
  iguales(comprobarCompatibilidad(actividad, espacio),
    { compatible: false, mensaje: 'Faltan recursos: Micrófono, Proyector' }, 'Mensaje de recursos incorrecto');
});

console.log('\n2. obtenerEspaciosCompatibles');
test('filtra, conserva el orden y devuelve un array nuevo', () => {
  const actividad = { id: 1, asistentes: 15, franja: 'segunda', recursosNecesarios: [] };
  const espacios = [
    { id: 4, capacidad: 15, franjasOcupadas: [], recursos: [], distancia: 3 },
    { id: 7, capacidad: 10, franjasOcupadas: [], recursos: [], distancia: 1 },
    { id: 9, capacidad: 20, franjasOcupadas: [], recursos: [], distancia: 2 }
  ];
  const resultado = obtenerEspaciosCompatibles(actividad, espacios);
  iguales(resultado.map(e => e.id), [4, 9], 'Filtrado u orden incorrectos');
  assert(resultado !== espacios, 'Debe devolver un array nuevo');
});

test('con un array vacío devuelve otro array vacío', () => {
  const actividad = { id: 1, asistentes: 1, franja: 'primera', recursosNecesarios: [] };
  iguales(obtenerEspaciosCompatibles(actividad, []), [], 'Resultado incorrecto para array vacío');
});

console.log('\n3. Strategy');
test('mejor ajuste usa plazas libres, distancia e id', () => {
  const actividad = { asistentes: 20 };
  const espacios = [
    { id: 4, capacidad: 30, distancia: 2 },
    { id: 2, capacidad: 25, distancia: 5 },
    { id: 7, capacidad: 25, distancia: 3 }
  ];
  iguales(new EstrategiaMejorAjuste().ordenar(actividad, espacios).map(e => e.id),
    [7, 2, 4], 'Orden incorrecto');
  iguales(espacios.map(e => e.id), [4, 2, 7], 'La estrategia ha modificado el array original');
});

test('menor distancia usa distancia, plazas libres e id', () => {
  const actividad = { asistentes: 20 };
  const espacios = [
    { id: 8, capacidad: 25, distancia: 2 },
    { id: 3, capacidad: 30, distancia: 1 },
    { id: 5, capacidad: 24, distancia: 2 }
  ];
  iguales(new EstrategiaMenorDistancia().ordenar(actividad, espacios).map(e => e.id),
    [3, 5, 8], 'Orden incorrecto');
});

console.log('\n4. crearPropuesta');
test('genera el identificador con el mayor id más uno y no añade al array', () => {
  const asignaciones = [
    { id: 2, actividadId: 90, estado: 'CANCELADA' },
    { id: 7, actividadId: 91, estado: 'REALIZADA' }
  ];
  const actividad = { id: 12, asistentes: 10, franja: 'tercera', recursosNecesarios: [] };
  const espacio = { id: 6, capacidad: 15, franjasOcupadas: [], recursos: [] };
  const resultado = crearPropuesta(asignaciones, actividad, espacio);
  iguales(resultado, {
    ok: true, mensaje: 'Propuesta creada',
    asignacion: { id: 8, actividadId: 12, espacioId: 6, franja: 'tercera', estado: 'PROPUESTA' }
  }, 'Propuesta incorrecta');
  assert(asignaciones.length === 2, 'La función no debe añadir la propuesta al array');
});

test('rechaza una actividad con asignación activa', () => {
  const asignaciones = [{ id: 5, actividadId: 12, espacioId: 1, franja: 'segunda', estado: 'CONFIRMADA' }];
  const actividad = { id: 12, asistentes: 10, franja: 'tercera', recursosNecesarios: [] };
  const espacio = { id: 6, capacidad: 15, franjasOcupadas: [], recursos: [] };
  iguales(crearPropuesta(asignaciones, actividad, espacio),
    { ok: false, mensaje: 'La actividad ya tiene una asignación activa', asignacion: null },
    'No detecta la asignación activa');
});

console.log('\n5. State');
test('confirmar ocupa la franja y cambia a CONFIRMADA', () => {
  const asignacion = { id: 1, actividadId: 2, espacioId: 6, franja: 'tercera', estado: 'PROPUESTA' };
  const espacios = [{ id: 6, franjasOcupadas: ['primera'] }];
  const resultado = new AsignacionContext(asignacion, espacios).confirmar();
  iguales(resultado, { ok: true, mensaje: 'Asignación confirmada' }, 'Retorno incorrecto');
  assert(asignacion.estado === 'CONFIRMADA', 'No cambia el estado');
  iguales(espacios[0].franjasOcupadas, ['primera', 'tercera'], 'No ocupa correctamente la franja');
});

test('no permite realizar una PROPUESTA y no modifica datos', () => {
  const asignacion = { id: 1, actividadId: 2, espacioId: 6, franja: 'tercera', estado: 'PROPUESTA' };
  const copia = structuredClone(asignacion);
  const resultado = new AsignacionContext(asignacion, [{ id: 6, franjasOcupadas: [] }]).realizar();
  iguales(resultado, { ok: false, mensaje: 'No se puede realizar una asignación en estado PROPUESTA' }, 'Retorno incorrecto');
  iguales(asignacion, copia, 'Una operación prohibida no debe modificar la asignación');
});

test('cancelar una CONFIRMADA libera la franja', () => {
  const asignacion = { id: 1, actividadId: 2, espacioId: 6, franja: 'segunda', estado: 'CONFIRMADA' };
  const espacios = [{ id: 6, franjasOcupadas: ['primera', 'segunda', 'tercera'] }];
  const resultado = new AsignacionContext(asignacion, espacios).cancelar();
  iguales(resultado, { ok: true, mensaje: 'Asignación cancelada' }, 'Retorno incorrecto');
  assert(asignacion.estado === 'CANCELADA', 'No cambia el estado');
  iguales(espacios[0].franjasOcupadas, ['primera', 'tercera'], 'No libera correctamente la franja');
});

console.log('\n' + '─'.repeat(58));
console.log(`Resultado: ${superados}/${total} tests públicos superados.`);
if (superados === total) {
  console.log('Los tests públicos están correctos. Revisa también DOM, persistencia y casos límite.');
} else {
  console.log('Corrige los apartados indicados y vuelve a ejecutar los tests.');
}
console.log('─'.repeat(58) + '\n');
process.exitCode = superados === total ? 0 : 1;
