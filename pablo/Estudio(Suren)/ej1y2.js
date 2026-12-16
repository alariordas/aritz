/* 
¿De qué trata el ejercicio?
Es una lista de tareas sencilla donde puedes:

Escribir una tarea y añadirla a la lista (tanto pulsando el botón como dando a Enter).

Pasar el ratón por encima de una tarea para que se ilumine.

Hacer clic sobre una tarea para marcarla o desmarcarla como completada (tachada).

Pulsar el botón Borrar de una tarea para eliminarla de la lista.
*/

const totalTareas = document.getElementById("totalTareas");
const areaEscribir = document.getElementById("inputTarea");
const añadir = document.getElementById("btnAgregar");
const listaTareas = document.getElementById("listaTareas");

function agregarTarea() {
    const texto = areaEscribir.value.trim();
    if (texto === "") return;

    const lista = document.createElement("li");
    lista.className = "itemTarea";
    lista.textContent = texto;

    const listaBoton = document.createElement("button");
    listaBoton.className = "btnBorrar";
    listaBoton.textContent = "Borrar";

    //el hover
    lista.addEventListener("mouseenter", () => {
        lista.classList.add("tareaIluminada"); //para añadir una nueva clase y no borrar el resto
    });

    lista.addEventListener("mouseleave", () => {
        lista.classList.remove("tareaIluminada"); //lo mismo para quitarlo
    });

    lista.addEventListener("click", ()=>{
        lista.classList.toggle("tareaCompletada"); //el toggle actua como un interruptor, si le das hace en este caso le pone la clase esa, si le das otra vez se lo quita
    });

    listaBoton.addEventListener("click", (e)=>{
        e.stopPropagation();
        lista.remove();
        totalTareas.textContent = Number.parseInt(totalTareas.textContent, 10) - 1;
    });

    lista.appendChild(listaBoton);
    listaTareas.appendChild(lista);

    areaEscribir.value = "";
    totalTareas.textContent = Number.parseInt(totalTareas.textContent, 10) + 1;
}

añadir.addEventListener("click", agregarTarea);  //si le da click o enter
areaEscribir.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        agregarTarea();
    };
});