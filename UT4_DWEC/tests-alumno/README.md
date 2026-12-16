# Tests públicos del alumnado

Desde la carpeta `examen/`, ejecuta:

```bash
node tests-alumno/run-tests.mjs
```

Los tests comprueban ejemplos representativos de:

- compatibilidad y orden de validación;
- filtrado e inmutabilidad básica;
- estrategias de ordenación;
- creación de propuestas;
- algunas transiciones de State.

## Importante

- Estos tests son **orientativos** y no contienen todos los casos de corrección.
- Superarlos no garantiza la nota máxima.
- Los tests finales utilizarán otros datos y comprobarán más límites, mensajes e inmutabilidad.
- El DOM y `localStorage` deben comprobarse también manualmente en el navegador.
