import type { Indice, Jugador } from './tipos'

/** Un JSON que no tiene la forma esperada (datos a medias, otra versión, una página de error...). */
export class DatosInvalidos extends Error {}

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor)
}

/**
 * Comprobación mínima de la forma: lo justo para que la interfaz no se rompa
 * al leer campos que no existen. La validación completa se hace en Python.
 */
export function comprobarJugador(datos: unknown): Jugador {
  const valido =
    esObjeto(datos) && esObjeto(datos.ficha) && esObjeto(datos.medias) && Array.isArray(datos.partidos) && Array.isArray(datos.tiros)
  if (!valido) {
    throw new DatosInvalidos('El fichero del jugador no tiene la forma esperada')
  }
  return datos as unknown as Jugador
}

export function comprobarIndice(datos: unknown): Indice {
  const valido = esObjeto(datos) && typeof datos.temporada === 'string' && Array.isArray(datos.jugadores)
  if (!valido) {
    throw new DatosInvalidos('El índice no tiene la forma esperada')
  }
  return datos as unknown as Indice
}
