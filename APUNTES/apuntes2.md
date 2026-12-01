# Guía Definitiva de Examen (DWEC - 2.º DAW)

> **Modo de uso:** Esta guía está diseñada como un manual paso a paso para consultar durante el examen. Busca qué te pide el enunciado en cada sección, copia la estructura base y adáptala a los nombres de tus variables e `id` del HTML.

---

## 0. Plan de Ataque (Orden obligatorio para no suspender)

No empieces nunca por los botones ni por los patrones más difíciles. Sigue este orden estricto:

1. **Inspección del HTML (2 minutos):**
   * Abre `index.html` y apunta en un papel todos los `id` de: inputs, selects, botones, tablas (`<tbody>`), listas (`<ul>`), resúmenes (`<dl>`) y zonas de mensajes.
   * Mira si el `<script>` lleva `type="module"` (si lo lleva, necesitarás `import`/`export` y abrirlo con Live Server; si no lo lleva, todo va en un único archivo o scripts normales).
2. **Funciones puras y lógica de negocio (Prioridad Máxima):**
   * Escribe primero las funciones que calculan, validan, crean objetos y generan resúmenes.
   * **REGLA DE ORO:** Estas funciones **NO** deben tener `document.getElementById` ni `localStorage`. Si el profesor pasa tests automáticos (como en *Expediciones*), esto te asegura aprobar aunque la interfaz tenga algún fallo.
3. **Almacén de datos (Singleton) + Pintado básico (`DOMFacade`):**
   * Crea la clase que guarda el array de datos y haz que al abrir la página se pinten los datos iniciales en la tabla o lista.
4. **Conectar los eventos principales:**
   * Crear elemento, añadir sub-elemento (ej. añadir paquete a expedición) y cambiar estado.
5. **Extras de nota (Solo cuando todo lo anterior funcione):**
   * Filtros de búsqueda (*Strategy*), botón Deshacer (*Command*), estadísticas/promedios y guardado en `localStorage`.

---

## 1. Diccionario de Patrones: "Si el enunciado te pide X $\rightarrow$ Haz Y"

### A) Si te pide: "Crear distintos tipos de objetos según un selector"
* **Ejemplos:** Portátil / Monitor / Periférico; Tren AVE / Cercanías / Mercancías.
* **Patrón:** **Factory Method** + **Herencia (`extends`)**.
* **Paso a paso:**
  1. Crea una clase padre con lo común y clases hijas con `super(...)` para lo específico.
  2. Crea una clase `Factory` con un método `static crear(...)` y un `if / else if`.

```javascript
// 1. Jerarquía de clases
class Vehiculo {
  constructor(nombre, velocidad, categoria) {
    this.nombre = nombre;
    this.velocidad = Number(velocidad);
    this.categoria = categoria;
  }
}

class TrenAVE extends Vehiculo {
  constructor(nombre, velocidad, vagones) {
    super(nombre, velocidad, "Alta Velocidad");
    this.vagones = vagones;
  }
}

class TrenMercancias extends Vehiculo {
  constructor(nombre, velocidad, carga) {
    super(nombre, velocidad, "Mercancías");
    this.carga = carga;
  }
}

// 2. Fábrica
class VehiculoFactory {
  static crear(tipo, nombre, velocidad, datoExtra) {
    if (tipo === "ave") {
      return new TrenAVE(nombre, velocidad, datoExtra);
    } else if (tipo === "mercancias") {
      return new TrenMercancias(nombre, velocidad, datoExtra);
    } else {
      return null;
    }
  }
}
```

---

### B) Si te pide: "Construir un objeto paso a paso con datos obligatorios y varios opcionales"
* **Ejemplos:** Un pedido con solicitante y producto (obligatorios) + cantidad, prioridad, aula, garantía, observaciones (opcionales).
* **Patrón:** **Builder**.
* **Paso a paso:**
  1. El `constructor` recibe **solo** los parámetros obligatorios y pone valores por defecto a los opcionales.
  2. Cada método `setAlgo(valor)` comprueba si viene dato, lo asigna y **siempre termina con `return this;`**.
  3. El método `build()` devuelve `this.objeto`.

```javascript
class PedidoBuilder {
  constructor(solicitante, producto) {
    this.pedido = {
      solicitante: solicitante,
      producto: producto,
      cantidad: 1,
      prioridad: "Normal",
      aula: "Sin asignar",
      garantia: false,
      observaciones: ""
    };
  }

  setCantidad(valor) {
    if (Number(valor) > 0) {
      this.pedido.cantidad = Number(valor);
    }
    return this;
  }

  setPrioridad(valor) {
    if (valor && valor.trim() !== "") {
      this.pedido.prioridad = valor.trim();
    }
    return this;
  }

  setGarantia(check) {
    this.pedido.garantia = Boolean(check);
    return this;
  }

  setObservaciones(texto) {
    if (texto && texto.trim() !== "") {
      this.pedido.observaciones = texto.trim();
    }
    return this;
  }

  build() {
    return this.pedido;
  }
}

// Cómo se usa en main.js:
const pedidoFinal = new PedidoBuilder(solicitante, producto)
  .setCantidad(inputCantidad.value)
  .setPrioridad(selectPrioridad.value)
  .setGarantia(checkGarantia.checked)
  .setObservaciones(inputObs.value)
  .build();
```

---

### C) Si te pide: "Una única instancia compartida" + "Que la vista se actualice sola al cambiar datos"
* **Ejemplos:** Registro único de pedidos, `TrenStore`, `AlmacenExpediciones`.
* **Patrones:** **Singleton** + **Observer**.
* **Paso a paso:**
  1. Usa una propiedad estática `Clase.instancia` para devolver siempre el mismo objeto.
  2. Añade un array `this.suscriptores = []`, un método `suscribir(fn)` y un método `notificar()`.
  3. Llama a `this.notificar()` al final de **todos** los métodos que modifiquen datos (`agregar`, `eliminar`, `vaciar`, `cambiarEstado`).

```javascript
class AlmacenDatos {
  constructor() {
    if (AlmacenDatos.instancia) {
      return AlmacenDatos.instancia;
    }
    this.lista = [];
    this.suscriptores = [];
    AlmacenDatos.instancia = this;
  }

  static getInstance() {
    if (!AlmacenDatos.instancia) {
      AlmacenDatos.instancia = new AlmacenDatos();
    }
    return AlmacenDatos.instancia;
  }

  // --- OBSERVER ---
  suscribir(funcion) {
    this.suscriptores.push(funcion);
  }

  notificar() {
    for (let i = 0; i < this.suscriptores.length; i++) {
      this.suscriptores[i](this.lista);
    }
  }

  // --- MÉTODOS DE DATOS ---
  obtenerTodos() {
    return this.lista;
  }

  agregar(item) {
    this.lista.push(item);
    this.notificar(); // Avisa a la interfaz automáticamente
  }

  vaciar() {
    this.lista = [];
    this.notificar();
  }
}
```

---

### D) Si te pide: "Botón Deshacer última acción"
* **Ejemplos:** Deshacer creación de expedición, deshacer añadir paquete, deshacer avance de estado, deshacer registro de tren.
* **Patrón:** **Command**.
* **Paso a paso:**
  1. Cada acción que modifica datos se mete en una clase `Comando` con dos métodos: `ejecutar()` (devuelve `true` si tuvo éxito, `false` si falló la validación) y `deshacer()`.
  2. Guarda en `this` los datos necesarios para revertir (ej. el `id` creado o el `estadoAnterior`).
  3. Crea un `HistorialComandos` con un array `this.pila = []`. Solo apila si `ejecutar()` devuelve `true`.

```javascript
// Ejemplo de Comando para avanzar estado
class AvanzarEstadoComando {
  constructor(almacen, id) {
    this.almacen = almacen;
    this.id = id;
    this.estadoAnterior = null;
  }

  ejecutar() {
    const item = this.almacen.buscar(this.id);
    if (!item) return false;

    this.estadoAnterior = item.estado; // Guardamos foto antes de cambiar
    const res = obtenerSiguienteEstado(item);
    if (res.cambiado) {
      this.almacen.cambiarEstado(this.id, res.nuevoEstado);
      return true;
    }
    return false;
  }

  deshacer() {
    if (this.estadoAnterior !== null) {
      this.almacen.cambiarEstado(this.id, this.estadoAnterior);
    }
  }
}

// Gestor del historial (Pila LIFO)
class HistorialComandos {
  constructor(alCambiarEstadoBoton) {
    this.pila = [];
    this.alCambiar = alCambiarEstadoBoton; // Callback para activar/desactivar botón
  }

  ejecutar(comando) {
    const ok = comando.ejecutar();
    if (ok) {
      this.pila.push(comando);
    }
    if (this.alCambiar) {
      this.alCambiar(this.pila.length > 0);
    }
    return ok;
  }

  deshacer() {
    if (this.pila.length === 0) return false;
    const ultimoComando = this.pila.pop();
    ultimoComando.deshacer();
    if (this.alCambiar) {
      this.alCambiar(this.pila.length > 0);
    }
    return true;
  }
}
```

---

### E) Si te pide: "Filtrar por varios criterios" o "Calcular precios/tiempos distintos según tipo"
* **Ejemplos:** Buscador por destino, por estado o ambos; cálculo de tiempo de viaje según categoría de tren.
* **Patrón:** **Strategy**.
* **Paso a paso:**
  1. Crea una clase que guarde el criterio seleccionado (`this.criterio`).
  2. Normaliza siempre los textos (minúsculas, sin espacios sobrantes y sin tildes) antes de comparar con `.includes()`.

```javascript
function normalizar(texto) {
  if (!texto) return "";
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

class FiltroStrategy {
  constructor() {
    this.criterio = "todos";
  }

  setCriterio(nuevoCriterio) {
    this.criterio = nuevoCriterio;
  }

  filtrar(lista, textoBuscado) {
    const q = normalizar(textoBuscado);
    if (q === "") return lista; // Si el buscador está vacío, devuelve todo

    const resultado = [];
    for (let i = 0; i < lista.length; i++) {
      const item = lista[i];
      const enDestino = normalizar(item.destino).includes(q);
      const enEstado = normalizar(item.estado).includes(q);

      if (this.criterio === "destino" && enDestino) {
        resultado.push(item);
      } else if (this.criterio === "estado" && enEstado) {
        resultado.push(item);
      } else if (this.criterio === "todos" && (enDestino || enEstado)) {
        resultado.push(item);
      }
    }
    return resultado;
  }
}
```

---

### F) Si te pide: "Separar el DOM de la lógica" y "Prohibido usar `innerHTML`"
* **Patrón:** **Facade** (`DOMFacade`).
* **Reglas críticas del DOM:**
  * Nunca uses `elemento.innerHTML = "..."` (resta puntos o invalida la práctica).
  * Para vaciar un contenedor (`<ul>`, `<tbody>`, `<dl>`), usa siempre el bucle `while (el.firstChild)`.
  * Para crear etiquetas, usa `document.createElement()` + `.textContent` + `.appendChild()`.

```javascript
class DOMFacade {
  constructor() {
    this.tablaCuerpo = document.getElementById("cuerpo-listado");
    this.cajaMensaje = document.getElementById("mensaje");
  }

  limpiarContenedor(nodo) {
    while (nodo.firstChild) {
      nodo.removeChild(nodo.firstChild);
    }
  }

  crearCelda(etiqueta, texto, clase) {
    const el = document.createElement(etiqueta);
    el.textContent = texto;
    if (clase) el.className = clase;
    return el;
  }

  mostrarMensaje(texto, esError) {
    this.cajaMensaje.textContent = texto;
    this.cajaMensaje.className = esError ? "mensaje mensaje--error" : "mensaje mensaje--ok";
    this.cajaMensaje.hidden = false;
  }

  pintarTabla(lista) {
    this.limpiarContenedor(this.tablaCuerpo);

    for (let i = 0; i < lista.length; i++) {
      const item = lista[i];
      const tr = document.createElement("tr");
      tr.dataset.id = String(item.id); // Útil para saber qué fila se pulsó

      tr.appendChild(this.crearCelda("td", item.destino));
      tr.appendChild(this.crearCelda("td", item.estado));
      tr.appendChild(this.crearCelda("td", item.paquetes.length + " uds", "num"));

      this.tablaCuerpo.appendChild(tr);
    }
  }
}
```

---

## 2. Recetas Rápidas de Lógica Pura (Para copiar y adaptar)

### 1. Validación completa de formularios
Comprueba siempre: **texto vacío**, **número inválido o $\le 0$**, **duplicados** y **capacidad máxima**.
```javascript
function validarElemento(listaExistente, nombre, cantidad, capacidadMax) {
  // 1. Texto vacío
  if (typeof nombre !== "string" || nombre.trim() === "") {
    return { valido: false, mensaje: "El nombre es obligatorio" };
  }

  // 2. Número válido > 0 (rechaza "", null, undefined, NaN, 0 y negativos)
  if (!(Number(cantidad) > 0)) {
    return { valido: false, mensaje: "La cantidad debe ser mayor que cero" };
  }

  // 3. Comprobar duplicado (ignorando mayúsculas/minúsculas)
  const nombreNorm = nombre.trim().toLowerCase();
  for (let i = 0; i < listaExistente.length; i++) {
    if (listaExistente[i].nombre.trim().toLowerCase() === nombreNorm) {
      return { valido: false, mensaje: "Ya existe un elemento con ese nombre" };
    }
  }

  // 4. Comprobar límite máximo
  if (Number(cantidad) > capacidadMax) {
    return { valido: false, mensaje: "Se supera el límite permitido" };
  }

  return { valido: true, mensaje: "Correcto" };
}
```

### 2. Generar nuevo ID autoincremental seguro
Nunca uses `array.length + 1` porque si borras elementos se repetirán los IDs. Busca siempre el máximo ID actual y suma 1:
```javascript
function obtenerSiguienteId(lista) {
  let maxId = 0;
  for (let i = 0; i < lista.length; i++) {
    const idActual = Number(lista[i].id) || 0;
    if (idActual > maxId) {
      maxId = idActual;
    }
  }
  return maxId + 1;
}
```

### 3. Máquina de estados (Cambiar de estado paso a paso)
```javascript
function avanzarEstado(objeto) {
  if (objeto.estado === "preparando") {
    if (objeto.paquetes.length === 0) {
      return { cambiado: false, nuevoEstado: "preparando", mensaje: "No puede salir vacío" };
    }
    return { cambiado: true, nuevoEstado: "en ruta", mensaje: "Ahora está en ruta" };
  } else if (objeto.estado === "en ruta") {
    return { cambiado: true, nuevoEstado: "entregada", mensaje: "Entregado correctamente" };
  } else {
    return { cambiado: false, nuevoEstado: objeto.estado, mensaje: "Ya estaba entregado" };
  }
}
```

### 4. Estadísticas, máximos y promedios
```javascript
function calcularResumen(lista) {
  if (lista.length === 0) {
    return { total: 0, suma: 0, media: 0, urgentes: 0, mayor: null };
  }

  let suma = 0;
  let urgentes = 0;
  let mayor = lista[0];

  for (let i = 0; i < lista.length; i++) {
    const peso = Number(lista[i].peso);
    suma = suma + peso;

    if (lista[i].urgente === true) {
      urgentes = urgentes + 1;
    }
    if (peso > Number(mayor.peso)) {
      mayor = lista[i];
    }
  }

  const media = Math.round((suma / lista.length) * 100) / 100;
  return { total: lista.length, suma: suma, media: media, urgentes: urgentes, mayor: mayor.codigo };
}
```

### 5. Redondeo a 2 decimales y formato en Euros
```javascript
function redondear2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

function formatearEuros(num) {
  return redondear2(num).toFixed(2).replace(".", ",") + " €";
}
```

### 6. Persistencia con `localStorage` y Copia Profunda
Cuando restablezcas datos desde un array constante (`datosIniciales`), **haz siempre copia profunda** para que modificar los datos nuevos no modifique la constante original por referencia:
```javascript
function copiarProfundo(datos) {
  return JSON.parse(JSON.stringify(datos));
}

// Guardar
function guardarStorage(clave, datos) {
  localStorage.setItem(clave, JSON.stringify(datos));
}

// Cargar
function cargarStorage(clave, datosPorDefecto) {
  const texto = localStorage.getItem(clave);
  if (texto) {
    return JSON.parse(texto);
  }
  return copiarProfundo(datosPorDefecto);
}

// Restablecer
function restablecerStorage(clave, datosPorDefecto) {
  localStorage.removeItem(clave);
  return copiarProfundo(datosPorDefecto);
}
```

---

## 3. Errores Típicos de Examen (Checklist antes de entregar)

* [ ] **Recarga de página al pulsar Enter:** ¿Has puesto `e.preventDefault()` en todos los `<form>`?
* [ ] **Inputs numéricos vacíos:** Recuerda que `Number("")` en JavaScript vale `0`, no `NaN`. Comprueba `input.value.trim() === ""` antes de convertir a `Number()`.
* [ ] **Mutación sin querer:** Si una función dice *"devuelve el nuevo estado sin modificar el objeto"*, no hagas `expedicion.estado = "en ruta"` dentro de esa función; hazlo fuera, en el almacén o comando.
* [ ] **Delegación de eventos en tablas/listas dinámicas:** Si los botones o filas de una tabla se crean dinámicamente, pon el `addEventListener("click", ...)` en el `<tbody>` o `<ul>` padre y usa `e.target.closest("tr")` para saber qué fila se pulsó.
* [ ] **Uso de `innerHTML`:** Revisa con `Ctrl + F` en todo tu proyecto que no aparezca la palabra `innerHTML` ni una sola vez.