import type { Medias } from '../datos/tipos'

/**
 * Porcentaje de tiro real (TS%): cuántos puntos saca por cada «posesión de tiro».
 * El 0,44 es la estimación estándar de cuántos tiros libres gastan una posesión
 * (los adicionales, los de dos y tres tiros, etc.).
 */
export function tiroReal(medias: Medias): number {
  const intentos = medias.tc_int + 0.44 * medias.tl_int
  if (intentos === 0) {
    return 0
  }
  return (medias.pts / (2 * intentos)) * 100
}
