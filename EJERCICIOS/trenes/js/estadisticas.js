'use strict';

/**
 * Servicio de estadísticas: agrupa los trenes por tipo y calcula
 * la velocidad y la capacidad promedio de cada grupo (y del total).
 */
const Estadisticas = Object.freeze({
  /**
   * @param {Tren[]} trenes
   * @returns {{ porTipo: Array, global: Object|null }}
   */
  calcular(trenes) {
    // Solo se tienen en cuenta valores numéricos válidos (robustez)
    const validos = trenes.filter(
      (t) => Number.isFinite(t.velocidad) && Number.isFinite(t.capacidad)
    );

    // Agrupación por tipo con reduce → { tipo: { cantidad, sumaVel, sumaCap } }
    const grupos = validos.reduce((acc, { tipo, velocidad, capacidad }) => {
      acc[tipo] ??= { cantidad: 0, sumaVelocidad: 0, sumaCapacidad: 0 };
      acc[tipo].cantidad += 1;
      acc[tipo].sumaVelocidad += velocidad;
      acc[tipo].sumaCapacidad += capacidad;
      return acc;
    }, {});

    const aResumen = (tipo, g) => ({
      tipo,
      cantidad: g.cantidad,
      velocidadMedia: g.cantidad ? g.sumaVelocidad / g.cantidad : 0,
      capacidadMedia: g.cantidad ? g.sumaCapacidad / g.cantidad : 0,
    });

    // Orden: el mismo de Tren.TIPOS, para una presentación estable
    const porTipo = Tren.TIPOS
      .filter((tipo) => grupos[tipo])
      .map((tipo) => aResumen(tipo, grupos[tipo]));

    const global = validos.length
      ? aResumen('Todos los trenes', {
          cantidad: validos.length,
          sumaVelocidad: validos.reduce((s, t) => s + t.velocidad, 0),
          sumaCapacidad: validos.reduce((s, t) => s + t.capacidad, 0),
        })
      : null;

    return { porTipo, global };
  },
});
