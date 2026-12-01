# Examen práctico DWEC · Gestor de ocupación de espacios

## Ejecución

El proyecto utiliza módulos ES. Ejecútalo mediante un servidor local, Usar la extensión **Live Server** de Visual Studio Code.

## Archivo que debes completar

Trabaja principalmente en `script.js`. Busca los comentarios `TODO`.

No cambies:

- nombres ni parámetros de las funciones y métodos obligatorios;
- orden de los parámetros;
- instrucciones `export`;
- identificadores de `index.html`;
- nombres de los archivos.

Puedes crear funciones, métodos y constantes auxiliares.

## Separación obligatoria

- **Lógica:** procesa únicamente los parámetros y devuelve resultados.
- **Interfaz:** lee controles, llama a la lógica y renderiza.
- **Persistencia:** guarda y recupera `asignaciones` y `espacios`.

Las funciones obligatorias no deben acceder al DOM ni a `localStorage`.

## Clave de almacenamiento

```text
dwec_asignaciones_espacios
```

## Tests públicos

Desde la carpeta `examen/`, ejecuta:

```bash
node tests-alumno/run-tests.mjs
```

Son pruebas orientativas. No incluyen todos los casos de corrección y no sustituyen la comprobación manual del DOM y de `localStorage`.

## Entrega

Entrega la carpeta completa `examen/` con:

- `index.html`
- `style.css`
- `script.js`
- `LEEME.md`
- `tests-alumno/`

Antes de entregar, revisa la consola y prueba búsqueda, propuesta, confirmación, cancelación, recarga y restablecimiento.
