# UD7. Gestión de eventos y formularios en JavaScript

## Contenidos de la unidad

* Eventos.
* Objeto Event.
* Event handler y event listener.
* Eventos más comunes.
* Validación de formularios.

---

## 1. Eventos

Los eventos de JavaScript son acciones que puede realizar el usuario o el propio navegador. Cuando abrimos una página web, se producen muchos eventos de forma automática o por interacción:

* La carga completa del contenido de una página web.
* Hacer clic en el botón de envío para mandar un formulario de registro.
* Hacer clic en el menú del sitio web para desplegar los elementos del submenú.
* Pulsar una tecla en la barra de búsqueda para que aparezca el cuadro de autocompletar con sugerencias.

Los eventos son una característica crucial de JavaScript; sin ellos, la página sería estática y no interactiva.

---

## 2. Objeto Event

Todos los objetos asociados a las acciones heredan del objeto `Event`. Algunas de sus propiedades y métodos más útiles son:

* `stopPropagation()`: Evita la propagación de un evento durante el flujo de eventos.
* `target`: Devuelve el elemento que desencadenó el evento.
* `currentTarget`: Devuelve el elemento cuyos oyentes de eventos desencadenaron el evento.

---

## 3. Event Handler & Event Listener

* **Manejador de eventos (Event Handler):** Es una función de JavaScript que se ejecutará tan pronto como se active el evento.
* **Escuchador de eventos (Event Listener):** Se adjunta a un elemento en particular y espera/escucha cualquier cambio o acción que ocurra en ese elemento.

Existen **tres formas** de asignar eventos a los elementos del DOM:

### 3.1. Manejadores de eventos en línea (Inline Event Handlers)

Es la forma más básica. Consiste en añadir el atributo del evento directamente en la etiqueta HTML. Aunque es sencillo, generalmente no es muy utilizado hoy en día.

### 3.2. Propiedades de los manejadores de eventos (Event Handler Properties)

Es muy similar a los eventos en línea, pero sin necesidad de asociar atributos directamente en el elemento HTML. Se consigue el mismo resultado escribiendo las líneas de código directamente en el archivo JavaScript.

> **Ejercicio de reflexión:** ¿Qué pasa cuando agregamos el archivo `.js` en el `<head>`? *(El script se ejecuta antes de que se cargue el DOM, por lo que los elementos HTML aún no existen si no se controla la carga).*

### 3.3. Escuchadores de eventos (Event Listeners)

No asignan un evento directamente como propiedad, sino que utilizan el método `addEventListener()` sobre un elemento para escuchar el evento que ocurra.

Este método toma dos parámetros principales:

1. El nombre del evento que se está escuchando (ej. `'click'`).
2. La función *callback* que se ejecutará cuando ocurra el evento.

---

## 4. Eventos más comunes de JavaScript

### 4.1. Eventos de ratón

Son los más utilizados, ya que cada movimiento o clic del usuario genera un posible evento. El evento `click` es una combinación de `mousedown` (presionar) y `mouseup` (soltar). Por su parte, `mouseenter` y `mouseleave` permiten recrear el efecto *hover*.

| Evento | Descripción |
| :--- | :--- |
| `click` | Se dispara solo cuando se presiona y suelta el botón del ratón. |
| `dbClick` (`dblclick`) | Se dispara solo cuando se hace doble clic sobre un elemento. |
| `mousemove` | Se dispara cuando el puntero del ratón se mueve dentro de un elemento en particular. |
| `mouseenter` | Se dispara cuando el puntero del ratón entra en un elemento en particular. |
| `mouseleave` | Se dispara cuando el puntero del ratón sale de un elemento en particular. |

### 4.2. Eventos de teclado

Se disparan cada vez que el usuario pulsa, levanta o mantiene pulsada una tecla concreta.

| Evento | Descripción |
| :--- | :--- |
| `keypress` | Se dispara de forma continua mientras la tecla permanece pulsada. |
| `keydown` | Se dispara una sola vez cuando se presiona una tecla hacia abajo. |
| `keyup` | Se dispara una sola vez cuando se suelta una tecla. |

### 4.3. Eventos de formulario

Eventos clave cuando un usuario interactúa con los campos y el envío de un formulario.

| Evento | Descripción |
| :--- | :--- |
| `focus` | Se dispara cuando un elemento (como un campo `input`) recibe el foco. |
| `submit` | Se dispara cuando se envía un formulario HTML. |
| `blur` | Se dispara cuando un elemento pierde el foco. |

---

## 5. Validación de formularios

Cuando se introducen datos, el navegador y/o el servidor comprueban que tengan el formato correcto y cumplan las restricciones de la aplicación:

* **Validación del lado del cliente:** Realizada en el navegador antes de enviar los datos.
* **Validación del lado del servidor:** Realizada en el servidor tras recibir los datos.

En el **lado del cliente** existen dos tipos de validación:

### 5.1. Validación integrada de HTML

Se realiza usando atributos en los elementos `<input>`. Tiene mejor rendimiento que JavaScript, aunque es menos personalizable:

* `required`: Especifica que es obligatorio rellenar el campo antes de enviar el formulario.
* `minlength` y `maxlength`: Especifican la longitud mínima y máxima de datos textuales (cadenas).
* `min` y `max`: Especifican los valores mínimos y máximos para entradas numéricas.
* `type`: Especifica el tipo de dato esperado (número, correo electrónico `email`, `url`, etc.).
* `pattern`: Especifica una expresión regular que define el patrón que deben seguir los datos introducidos.

### 5.2. Validación mediante JavaScript (API de validación de restricciones)

Es completamente personalizable. La mayoría de navegadores admiten la API de validación de restricciones, disponible en las siguientes interfaces del DOM:

* `HTMLButtonElement` (`<button>`)
* `HTMLFieldSetElement` (`<fieldset>`)
* `HTMLInputElement` (`<input>`)
* `HTMLOutputElement` (`<output>`)
* `HTMLSelectElement` (`<select>`)
* `HTMLTextAreaElement` (`<textarea>`)

#### Propiedades de la API

* `validationMessage`: Devuelve un mensaje localizado que describe las restricciones que el control no satisface. Si es válido o no aplica (`willValidate` es falso), devuelve una cadena vacía.
* `validity`: Devuelve un objeto `ValidityState` con propiedades booleanas que describen el estado de validez del elemento:
  * `patternMismatch`: `true` si el valor no coincide con el atributo `pattern` (activa `:invalid`).
  * `tooLong`: `true` si el valor supera la longitud máxima de `maxlength` (activa `:invalid`).
  * `tooShort`: `true` si el valor es inferior a la longitud mínima de `minlength` (activa `:invalid`).
  * `rangeOverflow`: `true` si el valor es mayor que el máximo definido en `max` (activa `:invalid` y `:out-of-range`).
  * `rangeUnderflow`: `true` si el valor es menor que el mínimo definido en `min` (activa `:invalid` y `:out-of-range`).
  * `typeMismatch`: `true` si el valor no cumple la sintaxis requerida para tipos como `email` o `url` (activa `:invalid`).
  * `valid`: `true` si el elemento cumple todas las restricciones de validación (activa `:valid`); `false` en caso contrario (activa `:invalid`).
  * `valueMissing`: `true` si el elemento tiene el atributo `required` pero está vacío (activa `:invalid`).

#### Métodos de la API

Disponibles tanto en los controles de formulario como en el propio elemento `<form>`:

* `checkValidity()`: Devuelve `true` si el valor del elemento no tiene problemas de validez; `false` en caso contrario (disparando además un evento `invalid` en el elemento).
* `reportValidity()`: Informa al usuario de los campos no válidos mediante eventos y mensajes del navegador. Muy útil junto con `preventDefault()` en un manejador de eventos `submit`.
* `setCustomValidity(message)`: Añade un mensaje de error personalizado al elemento mediante JavaScript, permitiendo definir reglas de validación propias más allá de las estándar de HTML.