const formRegistro = document.getElementById("formRegistro");
const contadorUsuarios = document.getElementById("contadorUsuarios");
const campos = formRegistro.querySelectorAll("input, select");

// Recuperamos los usuarios guardados en localStorage (o array vacío si no hay ninguno aún)
const listaUsuarios = JSON.parse(localStorage.getItem("usuariosDaw")) || [];
contadorUsuarios.textContent = listaUsuarios.length;

function validarCampo(campo) {
    // Construye el id del span: si campo.id es "inputNombre", busca "errorInputNombre"
    const idSpan = "error" + campo.id.charAt(0).toUpperCase() + campo.id.slice(1);
    const spanError = document.getElementById(idSpan);

    // 1. Limpiamos siempre cualquier error personalizado previo
    campo.setCustomValidity("");

    // 2. Regla personalizada para inputCodigo
    if (campo.id === "inputCodigo" && !campo.value.trim().startsWith("DAW")) {
        campo.setCustomValidity("El código debe empezar por DAW en mayúsculas.");
    }

    // 3. Comprobamos validez (reglas HTML + regla personalizada)
    if (!campo.checkValidity()) {
        spanError.textContent = campo.validationMessage;
        campo.classList.add("campoError");
        return false;
    }

    spanError.textContent = "";
    campo.classList.remove("campoError");
    return true;
}

campos.forEach((campo) => {
    campo.addEventListener("focus", () => { //cuando entramos al campo
        campo.classList.add("campoActivo");
    });

    // TU TURNO — Punto 1: evento "blur" en cada campo
    // Cuando el campo pierda el foco: quítale la clase "campoActivo" y llama a validarCampo(campo)

    campo.addEventListener("blur", () => { //cuando salimos del campo
        campo.classList.remove("campoActivo");
        validarCampo(campo);
    });

});

formRegistro.addEventListener("submit", (e) => {
    // === SECCIÓN 1: Frenar el envío por defecto ===
    // Evita que el navegador recargue la página al pulsar el botón
    e.preventDefault();

    // === SECCIÓN 2: Validar todos los campos del formulario ===
    // Crea let todoValido = true;
    // Recorre "campos" con .forEach((campo) => { ... }) y si !validarCampo(campo), pon todoValido = false
    let todoValido = true;

    campos.forEach((campo) => {
        if (!validarCampo(campo)) {
            todoValido = false;
        }
    });

    // === SECCIÓN 3: Guardar datos si todo está correcto ===
    if (todoValido) {
        // 3.1. Crea un objeto usuario con los .value de cada campo (nombre, telefono, rol, codigo)
        const nuevoUsuario = {
            nombre: document.getElementById("inputNombre").value.trim,
            telefono: document.getElementById("inputTelefono").value.trim(),
            rol: document.getElementById("selectRol").value,
            codigo: document.getElementById("inputCodigo").value.trim()
        }

        // 3.2. Añade el objeto al array listaUsuarios con .push(...)
        listaUsuarios.push(nuevoUsuario);


        // 3.3. Guarda el array actualizado en localStorage con localStorage.setItem("usuariosDaw", JSON.stringify(listaUsuarios))
        localStorage.setItem("usuariosDAW", JSON.stringify(listaUsuarios));

        // 3.4. Actualiza contadorUsuarios.textContent con listaUsuarios.length y limpia con formRegistro.reset()
        contadorUsuarios.textContent = listaUsuarios.length;
        formRegistro.reset();
    }
});