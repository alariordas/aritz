// Función sencilla para sacar el resumen de los trenes guardados
export function calcularEstadisticas(trenes) {
  const total = trenes.length;

  if (total === 0) {
    return "0 trenes registrados";
  }

  let sumaVelocidades = 0;
  let urgentes = 0;

  for (let i = 0; i < trenes.length; i++) {
    sumaVelocidades = sumaVelocidades + trenes[i].velocidadMax;

    if (trenes[i].prioridad === "Urgente") {
      urgentes = urgentes + 1;
    }
  }

  const media = Math.round(sumaVelocidades / total);
  return "Total: " + total + " trenes | Velocidad media: " + media + " km/h | Urgentes: " + urgentes;
}
