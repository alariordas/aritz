# Apuntes Completos: Pack de 6 Mini-Juegos y Funciones JavaScript

Estos apuntes recopilan y explican en detalle la arquitectura, la lógica y cada una de las funciones utilizadas en el proyecto **`codigo-secreto-alumno`** y en los **6 mini-juegos de práctica**.

---

## 1. Mapa General de los 6 Mini-Juegos

Todos los juegos comparten una misma base de **estado**, **temporizador**, **control de intentos**, **finalización** y **persistencia en `localStorage`**, cambiando únicamente la mecánica principal de juego.

| Carpeta | Juego | Mecánica principal | Tiempo / Intentos | Clave `localStorage` |
| :--- | :--- | :--- | :--- | :--- |
| `01-numero-secreto/` | Número Secreto | Adivinar 4 dígitos distintos (`0–9`) por texto | 60s / 6 intentos | `mini-juego-numero-secreto-v1` |
| `02-memoria-iconos/` | Memoria de Símbolos | Elegir 3 símbolos distintos por casilla | 45s / 5 intentos | `mini-juego-memoria-simbolos-v1` |
| `03-secuencia-flechas/` | Secuencia de Flechas | Elegir 4 direcciones distintas por casilla | 60s / 7 intentos | `mini-juego-flechas-v1` |
| `04-codigo-letras/` | Código de Letras | Adivinar 4 letras distintas (`A–F`) por texto | 75s / 6 intentos | `mini-juego-letras-v1` |
| `05-calculo-expres/` | Cálculo Mental Exprés | Resolver 5 operaciones (`+`, `-`, `*`) | 45s / 3 vidas | `mini-juego-calculo-v1` |
| `06-busca-el-intruso/` | Busca el Intruso | Encontrar el emoji distinto en cuadrícula 4×4 (5 rondas) | 35s / 3 fallos | `mini-juego-intruso-v1` |

---

## 2. Variables de Estado Globales (Comunes)

Antes de las funciones, todos los archivos `script.js` declaran constantes de configuración y variables de estado para controlar la partida en tiempo real:

* **Constantes**:
  * `TIEMPO_INICIAL`: Segundos con los que empieza la cuenta atrás.
  * `MAX_INTENTOS`: Número máximo de intentos o vidas permitidas.
  * `PENALIZACION`: Segundos que se restan al cometer un fallo (`5`).
  * `STORAGE_KEY`: Nombre único bajo el cual se guardan las estadísticas en el navegador.
* **Variables de estado**:
  * `codigoSecreto` / `numeroSecreto` / `operacionActual`: El objetivo que el jugador debe descubrir o resolver.
  * `seleccionActual`: Array con lo que el jugador ha elegido en cada casilla (en juegos por posiciones como `02` y `03`).
  * `posicionSeleccionada`: Índice (`0`, `1`, `2`, `3`) de la casilla activa actualmente.
  * `intentosRestantes` y `tiempoRestante`: Contadores dinámicos.
  * `temporizador`: Guarda el ID devuelto por `setInterval` para poder detenerlo después con `clearInterval`.
  * `partidaActiva`: Booleano (`true`/`false`) que bloquea o permite interacciones del usuario.

---

## 3. Apuntes Detallados de Cada Función

### 3.1. Generación Aleatoria sin Repeticiones

**Nombres en los proyectos:** `generarCodigo()`, `generarNumeroSecreto()`, `generarSecuencia()`

* **¿Qué hace?** Crea una combinación aleatoria de longitud fija (3 o 4 elementos) asegurándose de que **ningún elemento se repita**.
* **¿Cómo funciona paso a paso?**
  1. Hace una copia del array original con `.slice()` (o un bucle `while`) para **no modificar** la lista constante original.
  2. Calcula un índice aleatorio con `Math.floor(azar() * disponibles.length)`.
  3. Añade el elemento elegido al array resultado con `.push()`.
  4. **Elimina** ese elemento de la lista `disponibles` (con `.splice(idx, 1)` o creando una nueva lista sin él). Así es matemáticamente imposible que vuelva a salir.
* **Detalle clave para tests (`azar = Math.random`):** Recibir `azar` como parámetro por defecto permite que las pruebas automáticas de Node.js le pasen una función fija (por ejemplo `() => 0`) para comprobar que el resultado es determinista y correcto.

---

### 3.2. Comprobación de Combinaciones (Pistas)

**Nombre:** `comprobarCombinacion(secreto, intento)`

* **¿Qué hace?** Compara el array `secreto` con el array `intento` y devuelve un objeto con dos contadores:

  ```js
  { correctos: number, descolocados: number }
  ```
* **¿Cómo funciona paso a paso?**
  1. Recorre cada posición `i` de `0` a `longitud - 1`.
  2. Si `secreto[i] === intento[i]`, suma `1` a `correctos` (coincidencia exacta: mismo valor y misma posición).
  3. Si **no** coincide en la misma posición (`else`), comprueba si `intento[i]` existe en algún otro lugar de `secreto` usando `secreto.indexOf(intento[i]) !== -1` (o un bucle interno). Si existe, suma `1` a `descolocados`.
* **¿Por qué usa `if ... else`?** Para evitar contar un mismo elemento como exacto y como descolocado a la vez.

---

### 3.3. Validación de Entrada sin Duplicados

**Nombre:** `combinacionValida(texto)` *(en texto)* / `combinacionValida()` *(en casillas)*

* **¿Qué hace?** Devuelve `true` únicamente si la combinación tiene la longitud correcta, todos sus elementos son válidos y **no hay ningún duplicado**.
* **¿Cómo funciona paso a paso?**
  1. Crea un objeto vacío `vistos = {}` que actúa como registro rápido.
  2. Recorre cada carácter o casilla:
     * Comprueba que no esté vacío y que pertenezca al conjunto permitido (`DIGITOS`, `LETRAS`, `COLORES`, `SIMBOLOS`, `FLECHAS`).
     * Comprueba si `vistos[elemento]` ya existe. Si ya existe, significa que está repetido y devuelve `false` inmediatamente.
     * Si es nuevo, lo marca como visto: `vistos[elemento] = true`.
  3. Si termina el bucle sin errores, devuelve `true`.

---

### 3.4. Generación de Operaciones Matemáticas (`05-calculo-expres`)

**Nombre:** `generarOperacion()`

* **¿Qué hace?** Genera una operación aleatoria (`+`, `-` o `*`) con dos números entre `2` y `13` y calcula su resultado exacto.
* **Detalle importante:** Si el operador es `-` y `b > a`, intercambia las variables `a` y `b` para evitar resultados negativos y mantener el cálculo ágil. Devuelve `{ texto, resultado }`.

---

### 3.5. Creación Dinámica del Tablero (`06-busca-el-intruso`)

**Nombre:** `crearTablero()`

* **¿Qué hace?** Limpia la cuadrícula y genera 16 botones (`4×4`) de forma dinámica.
* **¿Cómo funciona paso a paso?**
  1. Elige al azar una pareja de emojis parecidos de `PARES`.
  2. Elige una posición aleatoria `posIntruso` entre `0` y `15`.
  3. Crea los 16 botones con `document.createElement('button')`, asigna el atributo `data-intruso="1"` solo al botón diferente y le añade un `addEventListener('click', ...)`.
  4. Al hacer clic: si es el intruso avanza de ronda (y si llega a 5 llama a `finalizarPartida('victoria')`); si falla, resta una vida y aplica la penalización de `5` segundos.

---

### 3.6. Gestión del Temporizador

**Funciones:** `iniciarTemporizador()`, `detenerTemporizador()`, `mostrarTiempo()`

* **`iniciarTemporizador()`:**
  * Primero llama a `detenerTemporizador()` para evitar que se acumulen dos relojes a la vez si el usuario pulsa "Iniciar" varias veces.
  * Ejecuta `setInterval(..., 1000)` para restar `1` segundo a `tiempoRestante` cada segundo.
  * Si `tiempoRestante <= 0`, lo fija a `0`, actualiza la pantalla y llama a `finalizarPartida('tiempo')`.
* **`detenerTemporizador()`:**
  * Si `temporizador !== null`, ejecuta `clearInterval(temporizador)` y lo devuelve a `null`.
* **`mostrarTiempo()`:**
  * Convierte segundos totales a formato `MM:SS`:
    * Minutos: `Math.floor(tiempoRestante / 60)`
    * Segundos: `tiempoRestante % 60` (añadiendo `'0'` delante si es menor que `10`).
  * Actualiza también el ancho porcentual de la barra de progreso: `(tiempoRestante / TIEMPO_INICIAL * 100) + '%'`.

---

### 3.7. Persistencia en el Navegador (`localStorage`)

**Funciones:** `pintarEstadisticas()`, `actualizarEstadisticas(resultado)`

* **`pintarEstadisticas()`:**
  1. Lee el texto guardado con `localStorage.getItem(STORAGE_KEY)`.
  2. Si existe, lo convierte de string a objeto con `JSON.parse(raw)`. Si no existe, usa `{ jugadas: 0, ganadas: 0 }`.
  3. Pinta los números en el HTML (`textContent`).
* **`actualizarEstadisticas(resultado)`:**
  1. Lee el objeto actual igual que la función anterior.
  2. Incrementa `stats.jugadas++`.
  3. Solo si `resultado === 'victoria'`, incrementa `stats.ganadas++`.
  4. Convierte el objeto a texto con `JSON.stringify(stats)` y lo guarda con `localStorage.setItem(STORAGE_KEY, ...)`.
  5. Llama a `pintarEstadisticas()` para refrescar la pantalla al instante.

---

### 3.8. Flujo de la Partida e Interfaz

**Funciones:** `iniciarPartida()`, `comprobarIntento()` / `comprobarRespuesta()`, `finalizarPartida(resultado)`, `actualizarSeleccion()`, `mostrarIntentos()`, `registrarIntento(intento, pistas)`

* **`iniciarPartida()`:** Reinicia todas las variables a su valor inicial, genera el nuevo reto/código, limpia el historial (`innerHTML = ''`), habilita los controles, actualiza contadores y arranca el temporizador.
* **`actualizarSeleccion()`:** Recorre los botones de casillas (`.slot`), marca la casilla activa con la clase CSS `.selected`, muestra el símbolo/flecha/color elegido y habilita o deshabilita el botón **Comprobar** según `partidaActiva && combinacionValida()`.
* **`comprobarIntento()`:**
  1. Comprueba guardas de seguridad (`if (!partidaActiva) return;`).
  2. Valida la entrada.
  3. Obtiene pistas con `comprobarCombinacion()`.
  4. Resta `1` a `intentosRestantes` y añade la fila al historial.
  5. Comprueba condiciones de fin en orden: **victoria** → **penalización de tiempo (`Math.max(0, tiempoRestante - PENALIZACION)`)** → **tiempo agotado (`0`)** → **intentos agotados (`0`)**.
* **`finalizarPartida(resultado)`:**
  1. Si la partida ya estaba inactiva (`!partidaActiva`), sale inmediatamente para evitar contar estadísticas dos veces.
  2. Cambia `partidaActiva = false`, detiene el temporizador y deshabilita los botones/inputs.
  3. Llama a `actualizarEstadisticas(resultado)` y muestra el mensaje final revelando la solución.

---

## 4. Resumen de Métodos de JavaScript Más Usados

| Método / API | Para qué se usa en los juegos |
| :--- | :--- |
| `Math.floor(Math.random() * n)` | Obtener un índice entero aleatorio entre `0` y `n - 1`. |
| `Math.max(0, valor)` | Evitar que el tiempo restante sea negativo al restar penalización. |
| `.slice()` | Copiar un array sin modificar el original. |
| `.splice(idx, 1)` | Eliminar un elemento por su posición para evitar repeticiones. |
| `.indexOf(x) !== -1` | Comprobar si un elemento existe dentro de un array. |
| `setInterval` / `clearInterval` | Arrancar y detener la cuenta atrás cada 1000 ms. |
| `localStorage.getItem / setItem` | Guardar y recuperar estadísticas aunque se cierre la pestaña. |
| `JSON.stringify / JSON.parse` | Convertir objetos JS a texto para `localStorage` y viceversa. |
| `document.createElement` / `.prepend()` | Crear filas de historial nuevas y poner las más recientes arriba. |