// Patrón Strategy: calcula el tiempo de viaje de forma distinta según el tipo de tren
export class EstrategiaTiempoViaje {
  calcularTiempo(tren) {
    const distancia = 500; // Suponemos un trayecto de 500 km
    let velocidadReal = tren.velocidadMax;

    if (tren.categoria === "Alta Velocidad") {
      velocidadReal = tren.velocidadMax * 0.85;
    } else if (tren.categoria === "Cercanías") {
      velocidadReal = tren.velocidadMax * 0.60;
    } else {
      velocidadReal = tren.velocidadMax * 0.50;
    }

    const horas = distancia / velocidadReal;
    return horas.toFixed(2);
  }
}
