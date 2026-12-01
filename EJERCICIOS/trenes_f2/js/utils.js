// Funciones de ayuda para validar y sacar textos
export function validarTexto(valor) {
  if (valor.trim() === "") {
    return false;
  }
  return true;
}

export function formatearDatoExtra(tren) {
  if (tren.vagones) {
    return "Vagones: " + tren.vagones;
  }
  if (tren.paradas) {
    return "Paradas: " + tren.paradas;
  }
  if (tren.cargaToneladas) {
    return "Carga: " + tren.cargaToneladas;
  }
  return "";
}
