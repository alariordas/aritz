# Ejercicio: Videoteca — Gestor de películas

Desarrolla una aplicación web (HTML + CSS + JavaScript sin librerías) para gestionar una colección de películas.

## Datos de cada película

| Campo | Tipo | Reglas |
|---|---|---|
| Título | texto | Obligatorio, 1–60 caracteres |
| Género | lista | Acción, Comedia, Drama, Ciencia ficción, Terror, Animación |
| Duración | número | Entero entre 30 y 300 minutos |
| Puntuación | número | Entre 0 y 10, con un decimal como máximo |
| Vista | sí/no | Casilla de verificación |

## Requisitos (uno por criterio de la rúbrica)

1. **HTML semántico (0,5 p).** Usa `header`, `main`, `section`, `footer`, `fieldset`/`legend` y `label`. Valida el formulario y muestra el error de cada campo debajo de él. La maquetación se hace con Flexbox y/o Grid y debe adaptarse a móvil.
2. **Objetos y arrays (2 p).** Cada película es un objeto de la clase `Pelicula` y todas se guardan en un array. Se puede añadir, editar, eliminar y marcar como vista/no vista. El listado se actualiza solo tras cada cambio.
3. **LocalStorage (1,5 p).** Los datos se conservan al recargar. Si lo guardado está corrupto, la app arranca con la lista vacía sin romperse. Un botón «Borrar todo» pide confirmación y vacía tanto el array como LocalStorage.
4. **Filtrado (2 p).** Hay un buscador por título, por género o por ambos. No distingue mayúsculas, tildes ni espacios sobrantes. Si no hay resultados, muestra un mensaje que incluya el texto buscado.
5. **Promedios (2 p).** Para cada género se muestra la duración media y la puntuación media, además del total. Se calculan al entrar y al pulsar «Recalcular».
6. **Singleton (0,5 p).** El almacén de películas es un Singleton (`Videoteca.getInstance()`).
7. **Facade (0,5 p).** Todo el acceso al DOM, incluidos los eventos, pasa por una clase `DOMFacade`.
8. **Strategy, Observer y Command (1 p).**
   - **Strategy:** los criterios de búsqueda y los criterios de **ordenación** (título, puntuación, duración).
   - **Observer:** la videoteca avisa a sus suscriptores cuando cambia.
   - **Command:** añadir, editar, eliminar, marcar vista y borrar todo son comandos con un botón **Deshacer**.

## Entrega

Una carpeta con `index.html`, `css/` y `js/`. Debe funcionar al abrir `index.html` con doble clic, sin servidor.

La solución está en la carpeta `solucion/`.
