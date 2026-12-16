Parte 1: Enunciado del Ejercicio — Radar de Frecuencias
Descripción general: Aplicación web interactiva en HTML5, CSS3 y JavaScript nativo donde el jugador actúa como operador de radar y debe fijar códigos/frecuencias que aparecen en pantalla y pierden carga con el tiempo antes de llegar a cero.
Sistema de acceso (LocalStorage): Registro inicial si no hay credenciales guardadas (user y password) y login posterior validado contra LocalStorage con la API de validación de formularios HTML/JS, sin backend ni base de datos.
Mecánica y requisitos funcionales:
Generación periódica de señales aleatorias en posiciones aleatorias del radar con barra de carga descendente.
Entrada de texto al pulsar Enter para capturar la señal coincidente; hacer clic en una señal otorga una bonificación extra al capturarla.
Dificultad progresiva (mayor frecuencia de aparición y/o caída más rápida), 3 vidas iniciales (pierdes 1 si una señal se agota) y pantalla final con puntuación final, bestScore, lastScore en LocalStorage y botón de reinicio.
Requisitos técnicos: Código nativo sin frameworks, modularizado en funciones claras (acceso, motor de juego, persistencia y utilidades) y adaptable a escritorio y tablet.