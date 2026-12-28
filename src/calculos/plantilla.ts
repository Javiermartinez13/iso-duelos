import type { JugadorResumen } from '../datos/tipos'

/** Regla de scripts/descargar.py para añadir a las estrellas que jugaron poco. */
export const MINIMO_PARTIDOS = 30
export const MINIMO_PUNTOS = 20
export const PARTIDOS_DE_TEMPORADA = 82

/**
 * Los jugadores con los que se calculan percentiles, puestos y líderes. Los
 * añadidos quedan fuera: sus medias salen de pocos partidos y moverían la escala.
 */
export function losDeMasMinutos(jugadores: JugadorResumen[]): JugadorResumen[] {
  return jugadores.filter((jugador) => !jugador.anadido)
}

/** «los 150 jugadores con más minutos y 8 que jugaron menos…», para no repetirlo en cada página. */
export function describirPlantilla(jugadores: JugadorResumen[]): string {
  const base = losDeMasMinutos(jugadores).length
  const anadidos = jugadores.length - base
  const conMasMinutos = `los ${base} jugadores con más minutos`
  if (anadidos === 0) {
    return conMasMinutos
  }
  const jugaron = anadidos === 1 ? 'jugó' : 'jugaron'
  return `${conMasMinutos} y ${anadidos} que ${jugaron} menos, pero con al menos ${MINIMO_PARTIDOS} partidos y ${MINIMO_PUNTOS} puntos de media`
}
