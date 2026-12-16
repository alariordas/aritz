# Código Secreto - proyecto del alumnado

**Duración prevista:** 100 minutos. **Archivo editable:** `script.js`.

Esta es una plantilla de trabajo, **no un juego terminado**. La interfaz HTML y CSS está preparada. Los bloques `TODO` de JavaScript están intencionadamente incompletos; algunas pruebas fallarán hasta que los implementes.

## Reglas provisionales del juego

- Hay seis colores posibles y un código secreto de cuatro colores diferentes.
- Se selecciona primero una de las cuatro posiciones y después un color.
- Solo se puede comprobar cuando las cuatro posiciones contienen colores distintos.
- Hay ocho intentos y una cuenta atrás de 90 segundos.
- Cada intento incorrecto resta cinco segundos adicionales.
- Las pistas indican colores exactos y colores presentes en una posición diferente.
- La partida termina por victoria, tiempo agotado o intentos agotados.
- Se conservan en LocalStorage las estadísticas de partidas finalizadas y victorias.

## Ejecución local

Abrir la carpeta en Visual Studio Code. Con Python disponible:

```bash
python3 -m http.server 8000
```

Abrir `http://localhost:8000` en el navegador. También puede utilizarse otro servidor local.

## Pruebas públicas

Pruebas de lógica (solo Node.js):

```bash
npm test
```

Las pruebas públicas de Node.js cubren una parte de los requisitos de lógica. Comprueba también manualmente la interfaz en el navegador. Las pruebas de corrección del profesorado podrán incluir más casos y escenarios límite.

## Importante

- Mantener los nombres de funciones y los valores de retorno especificados en `script.js`.
- Se pueden añadir funciones auxiliares, pero no modificar `index.html`, `styles.css` ni las pruebas.
- Esta versión es **provisional**: los requisitos definitivos y la puntuación se concretarán en el enunciado del examen.
