'use strict';

/** Medias de duración y puntuación por género (y del total). */
const Estadisticas = Object.freeze({
  calcular(peliculas) {
    const validas = peliculas.filter((p) => Number.isFinite(p.duracion) && Number.isFinite(p.puntuacion));

    const acumular = (lista) => lista.reduce(
      (acc, p) => ({ n: acc.n + 1, minutos: acc.minutos + p.duracion, puntos: acc.puntos + p.puntuacion }),
      { n: 0, minutos: 0, puntos: 0 }
    );
    const resumir = (genero, { n, minutos, puntos }) => ({
      genero,
      cantidad: n,
      duracionMedia: n ? minutos / n : 0,
      puntuacionMedia: n ? puntos / n : 0,
    });

    // Agrupar por género con reduce
    const grupos = validas.reduce((acc, p) => {
      (acc[p.genero] ??= []).push(p);
      return acc;
    }, {});

    const porGenero = Pelicula.GENEROS
      .filter((g) => grupos[g])
      .map((g) => resumir(g, acumular(grupos[g])));

    const total = validas.length ? resumir('Total', acumular(validas)) : null;
    return { porGenero, total };
  },
});
