/* 
Iluminarla al pasar el ratón por encima.

Un clic: marcarla o desmarcarla como "En el carrito" (tachada).

Doble clic: sumar +1 a la cantidad de ese producto (por defecto empieza en 1).

Botón X: eliminar el producto de la lista sin afectar al tachado ni a la cantidad.


Añadir producto (click y keydown con "Enter"):

Crea una función anadirProducto() que recoja el texto limpio de #inputProducto (si está vacío, sal con return).

Crea un <li> con clase "filaProducto" y monta dentro estos elementos:

Un <span> con el nombre del producto.

Un <div class="grupoDerecha"> que lleve dentro:

Un <span class="cantidadProducto">1</span> (empieza en 1).

Un <button type="button" class="btnQuitar">X</button>.

Añade el <li> a #listaCompra, vacía el input y suma 1 a #totalProductos.
-----------------------------------
Hover (mouseenter y mouseleave):

Al entrar el ratón en el <li>, añade la clase "productoActivo"; al salir, quítala.
-------------------------------
Marcar comprado (click):

Al hacer un clic en el <li>, alterna la clase "enCarrito" con .classList.toggle().
-----------------------------------
Sumar cantidad (dblclick):

Al hacer doble clic en el <li>, lee el número actual del <span class="cantidadProducto"> de esa fila con Number.parseInt(..., 10) y súmale 1.
-------------------------------------
Quitar producto (click + stopPropagation):

Al pulsar el botón "X", frena la propagación con e.stopPropagation(), elimina el <li> con .remove() y resta 1 a #totalProductos.
*/
