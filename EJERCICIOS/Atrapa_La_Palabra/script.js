const listaPalabras = [
    "javascript", "evento", "formulario", "teclado", "raton",
    "pantalla", "codigo", "funcion", "variable", "navegador",
    "cliente", "servidor", "boton", "tiempo", "palabra"
];

let modoRegistro = true;
let puntos = 0;
let aciertos = 0;
let fallos = 0;
let vidas = 3;
let velocidadCaida = 2;
let tiempoAparicion = 2500;
let palabrasActivas = [];

let intervaloCaida = null;
let intervaloGeneracion = null;
let intervaloDificultad = null;

const seccionAuth = document.getElementById("seccion-auth");
const tituloAuth = document.getElementById("titulo-auth");
const formAuth = document.getElementById("form-auth");
const inputUser = document.getElementById("input-user");
const inputPassword = document.getElementById("input-password");
const btnAuth = document.getElementById("btn-auth");

const seccionInicio = document.getElementById("seccion-inicio");
const nombreUsuarioSpan = document.getElementById("nombre-usuario");
const inicioBestScore = document.getElementById("inicio-best-score");
const inicioLastScore = document.getElementById("inicio-last-score");
const btnEmpezar = document.getElementById("btn-empezar");

const seccionJuego = document.getElementById("seccion-juego");
const hudPuntos = document.getElementById("hud-puntos");
const hudAciertos = document.getElementById("hud-aciertos");
const hudFallos = document.getElementById("hud-fallos");
const hudVidas = document.getElementById("hud-vidas");
const zonaJuego = document.getElementById("zona-juego");
const inputPalabra = document.getElementById("input-palabra");

const seccionFin = document.getElementById("seccion-fin");
const finPuntos = document.getElementById("fin-puntos");
const finAciertos = document.getElementById("fin-aciertos");
const finFallos = document.getElementById("fin-fallos");
const finBestScore = document.getElementById("fin-best-score");
const btnReiniciar = document.getElementById("btn-reiniciar");

function inicializarApp() {
    const userGuardado = localStorage.getItem("user");
    const passGuardada = localStorage.getItem("password");

    if (userGuardado !== null && passGuardada !== null) {
        modoRegistro = false;
        tituloAuth.textContent = "Iniciar Sesión";
        btnAuth.textContent = "Entrar";
    } else {
        modoRegistro = true;
        tituloAuth.textContent = "Registro de Usuario";
        btnAuth.textContent = "Registrar";
    }
}

function gestionarAuth(event) {
    event.preventDefault();

    inputUser.setCustomValidity("");
    inputPassword.setCustomValidity("");

    const usuario = inputUser.value.trim();
    const password = inputPassword.value.trim();

    if (modoRegistro) {
        localStorage.setItem("user", usuario);
        localStorage.setItem("password", password);
        mostrarPantallaInicio();
    } else {
        const userGuardado = localStorage.getItem("user");
        const passGuardada = localStorage.getItem("password");

        if (usuario !== userGuardado) {
            inputUser.setCustomValidity("El usuario no coincide con el registrado.");
            inputUser.reportValidity();
            return;
        }

        if (password !== passGuardada) {
            inputPassword.setCustomValidity("La contraseña no es correcta.");
            inputPassword.reportValidity();
            return;
        }

        mostrarPantallaInicio();
    }
}

function mostrarPantallaInicio() {
    seccionAuth.classList.add("oculto");
    seccionFin.classList.add("oculto");
    seccionInicio.classList.remove("oculto");

    nombreUsuarioSpan.textContent = localStorage.getItem("user");
    inicioBestScore.textContent = localStorage.getItem("bestScore") || "0";
    inicioLastScore.textContent = localStorage.getItem("lastScore") || "0";
}

function iniciarPartida() {
    puntos = 0;
    aciertos = 0;
    fallos = 0;
    vidas = 3;
    velocidadCaida = 2;
    tiempoAparicion = 2500;
    palabrasActivas = [];
    zonaJuego.innerHTML = "";
    inputPalabra.value = "";

    actualizarMarcadores();

    seccionInicio.classList.add("oculto");
    seccionFin.classList.add("oculto");
    seccionJuego.classList.remove("oculto");
    inputPalabra.focus();

    crearPalabra();

    intervaloCaida = setInterval(moverPalabras, 40);
    intervaloGeneracion = setInterval(crearPalabra, tiempoAparicion);
    intervaloDificultad = setInterval(aumentarDificultad, 10000);
}

function obtenerPalabraAleatoria() {
    const indice = Math.floor(Math.random() * listaPalabras.length);
    return listaPalabras[indice];
}

function crearPalabra() {
    const texto = obtenerPalabraAleatoria();
    const divPalabra = document.createElement("div");
    divPalabra.classList.add("palabra");
    divPalabra.textContent = texto;
    divPalabra.style.top = "0px";

    zonaJuego.appendChild(divPalabra);

    const anchoMax = zonaJuego.clientWidth - divPalabra.offsetWidth;
    const posX = Math.floor(Math.random() * Math.max(1, anchoMax));
    divPalabra.style.left = posX + "px";

    const objetoPalabra = {
        texto: texto,
        elemento: divPalabra,
        top: 0,
        seleccionada: false
    };

    divPalabra.addEventListener("click", function (event) {
        event.target.classList.add("seleccionada");
        objetoPalabra.seleccionada = true;
        inputPalabra.focus();
    });

    palabrasActivas.push(objetoPalabra);
}

function moverPalabras() {
    const limiteInferior = zonaJuego.clientHeight;

    for (let i = palabrasActivas.length - 1; i >= 0; i--) {
        const item = palabrasActivas[i];
        item.top += velocidadCaida;
        item.elemento.style.top = item.top + "px";

        if (item.top + item.elemento.offsetHeight >= limiteInferior) {
            zonaJuego.removeChild(item.elemento);
            palabrasActivas.splice(i, 1);
            fallos++;
            vidas--;
            actualizarMarcadores();

            if (vidas <= 0) {
                terminarPartida();
                return;
            }
        }
    }
}

function comprobarPalabra(event) {
    if (event.key === "Enter") {
        const textoEscrito = inputPalabra.value.trim().toLowerCase();

        for (let i = 0; i < palabrasActivas.length; i++) {
            if (palabrasActivas[i].texto === textoEscrito) {
                const item = palabrasActivas[i];

                if (item.seleccionada) {
                    puntos += 2;
                } else {
                    puntos += 1;
                }

                aciertos++;
                zonaJuego.removeChild(item.elemento);
                palabrasActivas.splice(i, 1);
                actualizarMarcadores();
                break;
            }
        }

        inputPalabra.value = "";
    }
}

function aumentarDificultad() {
    velocidadCaida += 0.7;

    if (tiempoAparicion > 900) {
        tiempoAparicion -= 300;
        clearInterval(intervaloGeneracion);
        intervaloGeneracion = setInterval(crearPalabra, tiempoAparicion);
    }
}

function actualizarMarcadores() {
    hudPuntos.textContent = puntos;
    hudAciertos.textContent = aciertos;
    hudFallos.textContent = fallos;
    hudVidas.textContent = vidas;
}

function terminarPartida() {
    clearInterval(intervaloCaida);
    clearInterval(intervaloGeneracion);
    clearInterval(intervaloDificultad);

    localStorage.setItem("lastScore", puntos);

    const bestGuardado = parseInt(localStorage.getItem("bestScore")) || 0;
    if (puntos > bestGuardado) {
        localStorage.setItem("bestScore", puntos);
    }

    const bestActual = localStorage.getItem("bestScore") || "0";

    seccionJuego.classList.add("oculto");
    seccionFin.classList.remove("oculto");

    finPuntos.textContent = puntos;
    finAciertos.textContent = aciertos;
    finFallos.textContent = fallos;
    finBestScore.textContent = bestActual;
}

inputUser.addEventListener("input", function () {
    inputUser.setCustomValidity("");
});

inputPassword.addEventListener("input", function () {
    inputPassword.setCustomValidity("");
});

formAuth.addEventListener("submit", gestionarAuth);
btnEmpezar.addEventListener("click", iniciarPartida);
inputPalabra.addEventListener("keydown", comprobarPalabra);
btnReiniciar.addEventListener("click", iniciarPartida);

inicializarApp();
