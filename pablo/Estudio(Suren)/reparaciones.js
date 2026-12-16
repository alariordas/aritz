/*
    Al entrar o salir de cada casilla (focus y blur), se resalta el campo activo
     y se valida al instante si el usuario se deja algo mal.

El Número de Serie lleva una validación personalizada en JavaScript: tiene que
empezar obligatoriamente por "SN-" (en mayúsculas).

Al pulsar Registrar equipo (submit), se validan todos los campos a la vez.
 Si todo está correcto, se guarda la reparación en localStorage, se añade a
 la lista visible de abajo y se reinicia el formulario.

Si recargas la página (F5), las reparaciones guardadas siguen apareciendo
gracias a localStorage.
*/

// ==========================================
// SECCIÓN 1: Selección de DOM y carga inicial
// ==========================================
// 1.1. Guarda en constantes: formTaller, contadorEquipos y listaEquipos
// 1.2. Selecciona todos los input y select dentro de formTaller con .querySelectorAll("input, select")
// 1.3. Recupera el array "reparacionesTaller" de localStorage (JSON.parse) o inicia un array vacío []
// 1.4. Actualiza contadorEquipos.textContent con la longitud del array recuperado

const contadorEquipos = document.getElementById("contadorEquipos");
const formTaller = document.getElementById("formTaller");
const listaEquipos = document.getElementById("listaEquipos");
const campos = formTaller.querySelectorAll("input, select");
const listaReparaciones = JSON.parse(localStorage.getItem("reparacionesTaller")) || []; //si no existe el array lo creamos, si no lo recuperamos de la sesión

contadorEquipos.textContent = listaReparaciones.length;


// ==========================================
// SECCIÓN 2: Pintar un equipo en pantalla
// ==========================================
// Declara function pintarEquipo(equipo) { ... }
// - Crea un <li> con clase "itemEquipo"
// - Ponle como .textContent algo como: `${equipo.cliente} | ${equipo.serie} | ${equipo.servicio} (${equipo.presupuesto} €)`
// - Añádelo a listaEquipos con .appendChild()
// Fuera de la función, recorre el array recuperado de localStorage con .forEach() y 
// llama a pintarEquipo para cargar los guardados al abrir la web

function pintarEquipo(equipo) {
    const lista = document.createElement("li");
    lista.className = "itemEquipo";
    lista.textContent = `${equipo.cliente} | ${equipo.serie} | ${equipo.servicio} (${equipo.presupuesto} €)`;
    listaEquipos.appendChild(lista);
}
listaReparaciones.forEach(equipo => {
    pintarEquipo(equipo)
});

// ==========================================
// SECCIÓN 3: Función validarCampo(campo)
// ==========================================
// Declara function validarCampo(campo) { ... }
// --- 3.1. Localizar el span de error ---
// Construye el id del span: "error" + primera letra de campo.id en mayúscula + resto de campo.id
// Captura ese <span> con document.getElementById(...)

function validarCampo(campo) {
    const idSpan = "error" + campo.id.charAt(0).toUpperCase() + campo.id.slice(1); //aqui lo que hace es ir recortando las palabras para transformarlas en una sola
    const spanError = document.getElementById(idSpan);

    // --- 3.2. Limpiar error personalizado previo ---
    // Llama a campo.setCustomValidity("") para resetear reglas anteriores

    campo.setCustomValidity("");

    // --- 3.3. Validación personalizada (solo para inputSerie) ---
    // Si campo.id === "inputSerie" y el valor limpio (.trim()) NO empieza por "SN-" (.startsWith("SN-")):
    // Establece un mensaje con campo.setCustomValidity("El número de serie debe empezar por SN-")

    if (campo.id === "inputSerie" && !campo.value.trim().startsWith("SN-")) {
        campo.setCustomValidity("El número de serie debe empezar por SN-");
    }

    // --- 3.4. Comprobación final con checkValidity() ---
    // Si !campo.checkValidity():
    //   - Copia campo.validationMessage dentro del span de error
    //   - Añade la clase "campoError" al campo
    //   - Devuelve false
    // Si es válido:
    //   - Vacía el texto del span de error ("")
    //   - Quita la clase "campoError" al campo
    //   - Devuelve true

    if (!campo.checkValidity()) {
        spanError.textContent = campo.validationMessage;
        campo.classList.add("campoError");
        return false;
    } else {
        spanError.textContent = "";
        campo.classList.remove("campoError");
        return true;
    }
}

// ==========================================
// SECCIÓN 4: Eventos focus y blur en los campos
// ==========================================
// Recorre la lista de campos con .forEach((campo) => { ... }):
// - Evento "focus": añade la clase "campoActivo"
// - Evento "blur": quita la clase "campoActivo" y llama a validarCampo(campo)

campos.forEach((campo) => {
    campo.addEventListener("focus", () => {
        campo.classList.add("campoActivo");
    })
    campo.addEventListener("blur", () => {
        campo.classList.remove("campoActivo");
        validarCampo(campo);
    })
});

// ==========================================
// SECCIÓN 5: Evento submit del formulario
// ==========================================
// Escucha el evento "submit" en formTaller recibiendo (e):
// --- 5.1. Frenar envío por defecto ---
// Llama a e.preventDefault()
// --- 5.2. Validar todos los campos ---
// Crea let formularioValido = true;
// Recorre todos los campos con .forEach() y si !validarCampo(campo), pon formularioValido
//  = false

formTaller.addEventListener("submit", (e) => {
    e.preventDefault;
    let formularioValido = true;

    campos.forEach((campo) => {
        if (!validarCampo(campo)) {
            formularioValido = false;
        }
    });


    // --- 5.3. Guardar y actualizar si todo es válido ---
    // Si formularioValido es true:
    //   - Crea un objeto con los valores de inputCliente, inputSerie, selectServicio e inputPresupuesto
    //   - Añade el objeto al array con .push()
    //   - Guarda el array actualizado en localStorage con localStorage.setItem("reparacionesTaller", JSON.stringify(...))
    //   - Llama a pintarEquipo(nuevoEquipo) para dibujarlo en la lista
    //   - Actualiza contadorEquipos.textContent
    //   - Resetea el formulario con formTaller.reset()
    if (formularioValido) {
        const nuevoEquipo = {
            cliente: document.getElementById("inputCliente").value.trim(),
            serie: document.getElementById("inputSerie").value.trim(),
            servicio: document.getElementById("selectServicio").value,
            presupuesto: document.getElementById("inputPresupuesto").value
        };

        listaReparaciones.push(nuevoEquipo);
        localStorage.setItem("reparacionesTaller", JSON.stringify(listaReparaciones));

        pintarEquipo(nuevoEquipo);
        contadorEquipos.textContent = listaReparaciones.length;
        formTaller.reset();
    }
});