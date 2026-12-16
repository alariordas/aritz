const marcadorPuntos = document.getElementById("marcadorPuntos");
const contadorLetras = document.getElementById("contadorLetras");
const zonaPalabras = document.getElementById("zonaPalabras");
const campoPalabra = document.getElementById("campoPalabra");
const btnGenerar = document.getElementById("btnGenerar");

const bancoPalabras = ["formulario", "teclado", "raton", "validacion", "nodo", "listener"];


/* 
    llamamos al campoPalabra, con textContent recogemos el valor que nos indica el value y lo ponemos en el html
    value sirve para input select textarea etc
    textContent para span p div etc, 
    value recoge datos
    text muestra en el html
*/
campoPalabra.addEventListener("keyup", () =>{
    contadorLetras.textContent = campoPalabra.value.length;
});

btnGenerar.addEventListener("click", () =>{
    const indiceValor = Math.floor(Math.random() * bancoPalabras.length);
    const palabraElegida = bancoPalabras[indiceValor];

    const nuevoSpan = document.createElement("span");
    nuevoSpan.className ="palabraActiva";
    nuevoSpan.textContent = palabraElegida;

    zonaPalabras.appendChild(nuevoSpan);
});

campoPalabra.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const palabras = document.querySelectorAll(".palabraActiva");

    palabras.forEach((palabra) => {
      if (palabra.textContent === campoPalabra.value.trim()) {
        palabra.remove();
        marcadorPuntos.textContent = Number.parseInt(marcadorPuntos.textContent, 10) + 1;
        campoPalabra.value = "";
        contadorLetras.textContent = 0;
      }
    });
  }
});