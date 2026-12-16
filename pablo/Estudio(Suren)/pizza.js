/* 
Escribes un pedido (ej. "Pizza Margarita") y lo añades al panel (pulsando el botón 
o dando a Enter).

Al pasar el ratón por encima de un pedido, se resalta.

Si haces un clic sobre el pedido, lo marcas o desmarcas como Urgente 
(se pone en amarillo).

Si haces doble clic sobre el pedido, significa que ya está listo y entregado: 
desaparece del panel, resta 1 a los pendientes y suma 1 a los entregados.

Cada pedido lleva su botón Cancelar para borrarlo si el cliente se arrepiente 
(resta 1 a pendientes, no suma a entregados y no lo marca como urgente al hacer 
clic).
*/

// ==========================================
// SECCIÓN 1: Selección de elementos del DOM
// ==========================================
// 1.1. Guarda en constantes los marcadores: pedidosPendientes y pedidosEntregados    
// 1.2. Guarda en constantes los controles: inputPedido, btnNuevoPedido y muroPedidos
const pedidosPendientes = document.getElementById("pedidosPendientes");
const pedidosEntregados = document.getElementById("pedidosEntregados");
const inputPedido = document.getElementById("inputPedido");
const btnPedido = document.getElementById("btnNuevoPedido");
const pedidos = document.getElementById("muroPedidos");

// ==========================================
// SECCIÓN 2: Función principal crearPedido()
// ==========================================
// Declara function crearPedido() { ... } y dentro haz los siguientes pasos:

// --- 2.1. Validación inicial ---
// Recoge el texto de inputPedido sin espacios alrededor (.trim())
// Si el texto está vacío (""), corta la función con return

function crearPedido() {

    const texto = inputPedido.value.trim();
    if (texto.length === 0) {
        return;
    }

    // --- 2.2. Creación de etiquetas HTML ---
    // Crea un <div> para el ticket y asígnale la clase "ticketPedido"
    // Crea un <span> y mete dentro el texto del pedido (.textContent)
    // Crea un <button>, dale type = "button", clase "btnCancelar" y texto "Cancelar"

    const espacioTicket = document.createElement("div");
    espacioTicket.className = "ticketPedido";

    const espacioTexto = document.createElement("span");
    espacioTexto.textContent = texto;

    const btnCancelar = document.createElement("button");
    btnCancelar.type = "button";
    btnCancelar.className = "btnCancelar";
    btnCancelar.textContent = "Cancelar";

    // --- 2.3. Eventos del ticket ---
    // Evento "mouseenter" en el ticket: añade la clase "ticketResaltado"
    // Evento "mouseleave" en el ticket: quita la clase "ticketResaltado"
    // Evento "click" en el ticket: alterna la clase "ticketUrgente" con .toggle()
    // Evento "dblclick" en el ticket: elimina el ticket (.remove()), resta 1 
    // a pedidosPendientes y suma 1 a pedidosEntregados

    espacioTicket.addEventListener("mouseenter", () => {
        espacioTicket.classList.add("ticketResaltado");
    });
    espacioTicket.addEventListener("mouseleave", () => {
        espacioTicket.classList.remove("ticketResaltado");
    });
    espacioTicket.addEventListener("click", () => {
        espacioTicket.classList.toggle("ticketUrgente");
    });
    espacioTicket.addEventListener("dblclick", () => {
        espacioTicket.remove();
        pedidosPendientes.textContent = Number.parseInt(pedidosPendientes.textContent, 10) - 1;
        pedidosEntregados.textContent = Number.parseInt(pedidosEntregados.textContent, 10) + 1;
    });

    // --- 2.4. Evento del botón Cancelar ---
    // Evento "click" en el botón (recibiendo e):
    // - Frena la propagación con e.stopPropagation()
    // - Elimina el ticket del DOM con .remove()
    // - Resta 1 a pedidosPendientes
    btnCancelar.addEventListener("click", (e) => {
        e.stopPropagation();
        espacioTicket.remove();
        pedidosPendientes.textContent = Number.parseInt(pedidosPendientes.textContent, 10) - 1;
    });

    // --- 2.5. Montaje en pantalla y actualización ---
    // Mete el <span> y el <button> dentro del ticket (con .appendChild)
    // Mete el ticket dentro de muroPedidos (con .appendChild)
    // Vacía el valor de inputPedido (.value = "")
    // Suma 1 al texto de pedidosPendientes

    espacioTicket.appendChild(espacioTexto);
    espacioTicket.appendChild(btnCancelar);
    pedidos.appendChild(espacioTicket); //al haber echo (la estructura entera)  el ticket entero ya lo metemos en los pedidos pendientes
    inputPedido.value.textContent = "";
    pedidosPendientes.textContent = Number.parseInt(pedidosPendientes.textContent, 10) + 1;


}
// ==========================================
// SECCIÓN 3: Disparadores para crear pedidos
// ==========================================
// 3.1. Escucha el evento "click" en btnNuevoPedido para ejecutar crearPedido
// 3.2. Escucha el evento "keydown" en inputPedido y, si e.key === "Enter", ejecuta crearPedido()

btnPedido.addEventListener("click", () => {
    crearPedido();
});

inputPedido.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        crearPedido();
    }
});