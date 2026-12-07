import type { Tiro } from '../datos/tipos'

export interface Celda {
  /** Esquina inferior izquierda de la celda, en décimas de pie. */
  x: number
  y: number
  intentos: number
  anotados: number
}

/**
 * Agrupa los tiros en cuadrados de `tamano` décimas de pie. Con más de mil tiros
 * por jugador, los puntos sueltos se tapan junto al aro; las celdas muestran a la
 * vez cuánto tira desde cada sitio y cuánto mete.
 */
export function agruparEnCeldas(tiros: Tiro[], tamano: number): Celda[] {
  const celdas = new Map<string, Celda>()
  for (const [x, y, anotado] of tiros) {
    const celdaX = Math.floor(x / tamano) * tamano
    const celdaY = Math.floor(y / tamano) * tamano
    const clave = `${celdaX},${celdaY}`
    const celda = celdas.get(clave) ?? { x: celdaX, y: celdaY, intentos: 0, anotados: 0 }
    celda.intentos += 1
    celda.anotados += anotado
    celdas.set(clave, celda)
  }
  return [...celdas.values()]
}
