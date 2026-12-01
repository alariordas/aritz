# Guía Rápida de Examen (DWEC - 2.º DAW)
> **Cómo usar esta guía:** Lee el enunciado del examen, busca qué te está pidiendo en cada bloque y aplica la receta correspondiente.

---

## 0. Orden de ataque (Para aprobar seguro)
1. **Mira el HTML:** Apunta los `id` de todos los `<input>`, `<select>`, `<button>`, `<ul>`, `<tbody>` y cajas de mensajes.
2. **Haz primero las funciones de lógica pura** (cálculos, validaciones, resúmenes) **sin tocar el DOM**. Si el profesor pasa tests automáticos, esto te da el 60% de la nota.
3. **Monta el almacén (Singleton) + el pintado (DOMFacade)** para ver los datos iniciales en pantalla.
4. **Conecta los botones** (crear, añadir, cambiar estado).
5. **Deja para el final** los extras: filtros, botón deshacer y `localStorage`.

---

## 1. Si el enunciado te pide... (Patrones de Diseño)

### A) "Crear distintos tipos de objetos" (ej: Portátil/Monitor/Periférico o AVE/Cercanías/Mercancías)
* **Qué patrón usar:** **Factory** (Fábrica).
* **Qué tienes que hacer:** Crea una clase con un método estático y un `if / else if` que devuelva cada clase hija según el `tipo` elegido en el `<select>`.

```javascript
class ProductoFactory {
  static crear(tipo, nombre, precio, datoExtra) {
    if (tipo === "portatil") {
      return new Portatil(nombre, precio, datoExtra);
    } else if (tipo === "monitor") {
      return new Monitor(nombre, precio, datoExtra);
    }
    return null;
  }
}
```

### B) "Un objeto tiene 2 datos obligatorios y muchas opciones opcionales"
* **Qué patrón usar:** **Builder** (Constructor).
* **Qué tienes que hacer:** Crea una clase que reciba lo obligatorio en el `constructor`, tenga métodos `setAlgo(valor)` que terminen en `return this;` y un método `build()` al final.

```javascript
class PedidoBuilder {
  constructor(solicitante, producto) {
    this.pedido = { solicitante: solicitante, producto: producto, cantidad: 1, urgente: false };
  }
  setCantidad(cant) {
    if (cant > 0) this.pedido.cantidad = Number(cant);
    return this;
  }
  setUrgente(esUrgente) {
    this.pedido.urgente = esUrgente;
    return this;
  }
  build() {
    return this.pedido;
  }
}
```

### C) "Debe haber una única lista compartida en toda la app" / "Guardar estado centralizado"
* **Qué patrón usar:** **Singleton**.
* **Qué tienes que hacer:** Crea una clase `Almacen` donde el `constructor` compruebe si ya existe `Almacen.instancia`.

```javascript
class Almacen {
  constructor() {
    if (Almacen.instancia) {
      return Almacen.instancia;
    }
    this.datos = []; // Aquí van tus datos
    Almacen.instancia = this;
  }
  static getInstance() {
    if (!Almacen.instancia) {
      Almacen.instancia = new Almacen();
    }
    return Almacen.instancia;
  }
}
```

### D) "Que la pantalla / estadísticas / tabla se actualicen solas cuando cambien los datos"
* **Qué patrón usar:** **Observer** (dentro del Singleton).
* **Qué tienes que hacer:** Añade un array `this.suscriptores = []` en el Singleton, un método `suscribir(fn)` y llama a `this.notificar()` cada vez que añadas, borres o modifiques algo.

```javascript
// Dentro de la clase Almacen:
suscribir(funcion) {
  this.suscriptores.push(funcion);
}
notificar() {
  for (let i = 0; i < this.suscriptores.length; i++) {
    this.suscriptores[i]();
  }
}
```

### E) "Botón de Deshacer última acción"
* **Qué patrón usar:** **Command**.
* **Qué tienes que hacer:** Crea una clase por cada acción con dos métodos (`ejecutar()` y `deshacer()`) y una clase `Historial` con un array `this.pila = []`.

```javascript
class Historial {
  constructor() {
    this.pila = [];
  }
  ejecutar(comando) {
    if (comando.ejecutar()) {
      this.pila.push(comando);
    }
  }
  deshacer() {
    if (this.pila.length > 0) {
      const ultimo = this.pila.pop();
      ultimo.deshacer();
    }
  }
}
```

### F) "Filtrar por varios criterios" o "Calcular precio/tiempo distinto según el tipo"
* **Qué patrón usar:** **Strategy**.
* **Qué tienes que hacer:** Una clase con un atributo `this.criterio` y un método que aplique un `if / else if` según el criterio activo.

```javascript
class Filtro {
  constructor() {
    this.criterio = "todos";
  }
  aplicar(lista, texto) {
    const buscado = texto.trim().toLowerCase();
    if (buscado === "") return lista;

    const filtrados = [];
    for (let i = 0; i < lista.length; i++) {
      const item = lista[i];
      if (this.criterio === "destino" && item.destino.toLowerCase().includes(buscado)) {
        filtrados.push(item);
      } else if (this.criterio === "estado" && item.estado.toLowerCase().includes(buscado)) {
        filtrados.push(item);
      }
    }
    return filtrados;
  }
}
```

### G) "No mezclar el DOM con la lógica" / "Prohibido usar innerHTML"
* **Qué patrón usar:** **Facade** (`DOMFacade`).
* **Qué tienes que hacer:** Mete todos los `document.getElementById` en una clase y pinta listas/tablas usando `createElement` y `appendChild`.

```javascript
class DOMFacade {
  constructor() {
    this.lista = document.getElementById("mi-lista");
  }
  limpiar(elemento) {
    while (elemento.firstChild) {
      elemento.removeChild(elemento.firstChild);
    }
  }
  pintar(array) {
    this.limpiar(this.lista);
    for (let i = 0; i < array.length; i++) {
      const li = document.createElement("li");
      li.textContent = array[i].nombre;
      this.lista.appendChild(li);
    }
  }
}
```

---

## 2. Si el enunciado te pide... (Recetas de Lógica Típica)

### Si te pide: "Validar campos de formulario"
Comprueba siempre tres cosas: texto vacío, número menor o igual a 0, y códigos duplicados.
```javascript
if (nombre.trim() === "") {
  return { valido: false, mensaje: "El nombre es obligatorio" };
}
if (!(precio > 0)) { // OJO: !(precio > 0) también atrapa NaN y vacíos
  return { valido: false, mensaje: "El precio debe ser mayor que cero" };
}
// Comprobar duplicado en un array:
for (let i = 0; i < lista.length; i++) {
  if (lista[i].codigo.toLowerCase() === codigo.trim().toLowerCase()) {
    return { valido: false, mensaje: "El código ya existe" };
  }
}
```

### Si te pide: "Sumar totales, contar urgentes o buscar el mayor"
Usa el patrón de acumulador con bucle `for`:
```javascript
let sumaTotal = 0;
let contadorUrgentes = 0;
let mayor = lista[0];

for (let i = 0; i < lista.length; i++) {
  sumaTotal = sumaTotal + Number(lista[i].peso);
  if (lista[i].urgente === true) {
    contadorUrgentes = contadorUrgentes + 1;
  }
  if (lista[i].peso > mayor.peso) {
    mayor = lista[i];
  }
}
```

### Si te pide: "Redondear a 2 decimales"
Usa siempre esta fórmula para evitar errores de JavaScript (`10.555` $\rightarrow$ `10.56`):
```javascript
function redondear2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}
```

### Si te pide: "Persistir en localStorage y botón Restablecer datos"
* **Guardar:** `localStorage.setItem("clave", JSON.stringify(this.datos));`
* **Cargar al inicio:**
```javascript
const guardado = localStorage.getItem("clave");
if (guardado) {
  this.datos = JSON.parse(guardado);
} else {
  // Copia profunda para no machacar los datos iniciales originales
  this.datos = JSON.parse(JSON.stringify(datosIniciales));
}
```
* **Restablecer:** `localStorage.removeItem("clave");` y volver a clonar `datosIniciales`.

### Si te pide: "Evitar que el formulario recargue la página al pulsar Enter"
```javascript
formulario.addEventListener("submit", function(e) {
  e.preventDefault();
  // Aquí llamas a tu función de crear/añadir
});
```