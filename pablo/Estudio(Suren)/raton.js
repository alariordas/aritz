const mensajeEstado = document.getElementById("mensajeEstado");
const tarjetas = document.querySelectorAll(".tarjetaItem") //con esto podemos recoger varias clases a diferencia del de arriba
const textoOriginal = mensajeEstado.textContent; //hacemos como una copia del texto ya que luego va cambiar

tarjetas.forEach((tarjeta) => {
    const titulo = tarjeta.querySelector("h3").textContent;
    const contador = tarjeta.querySelector(".contadorClics");
    const btnReiniciar = tarjeta.querySelector(".btnReiniciar");

    tarjeta.addEventListener("mouseenter", () =>{  //se pone asi entre llaves para que solo se ejecute cuando salte el evento
        tarjeta.classList.add("tarjetaActiva"); //esto lo unico que hace es darle estilo a la tarjeta
        mensajeEstado.textContent = `Estas sobre: ${titulo}`; //aqui cambia el texto
    });

    tarjeta.addEventListener("mouseleave", () =>{
        tarjeta.classList.remove("tarjetaActiva");
        mensajeEstado.textContent = textoOriginal;
    });

    tarjeta.addEventListener("click", () =>{
        const actual = Number.parseInt(contador.textContent, 10);
        contador.textContent = actual +1;
    });

    tarjeta.addEventListener("dblclick", () =>{
        const actual = Number.parseInt(contador.textContent, 10);
        contador.textContent = actual +3;
    });

    btnReiniciar.addEventListener("click", (e) =>{
        e.stopPropagation(); //ponemos esto para que no sume 1 al contador, simplemente resetee
        contador.textContent = 0;
    });
});

