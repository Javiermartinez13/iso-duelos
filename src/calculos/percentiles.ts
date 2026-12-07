import type { Medias } from '../datos/tipos'
import { tiroReal } from './tiroReal'

/** Percentil 0-100: qué porcentaje de los valores es menor o igual que este. */
export function percentil(valor: number, todos: number[]): number {
  if (todos.length === 0) {
    return 0
  }
  const menoresOIguales = todos.filter((otro) => otro <= valor).length
  return Math.round((menoresOIguales / todos.length) * 100)
}

export interface EjeRadar {
  clave: 'pts' | 'reb' | 'ast' | 'rob' | 'tap' | 'ts'
  nombre: string
  valor: (medias: Medias) => number
}

export const EJES_RADAR: EjeRadar[] = [
  { clave: 'pts', nombre: 'Puntos', valor: (m) => m.pts },
  { clave: 'reb', nombre: 'Rebotes', valor: (m) => m.reb },
  { clave: 'ast', nombre: 'Asistencias', valor: (m) => m.ast },
  { clave: 'rob', nombre: 'Robos', valor: (m) => m.rob },
  { clave: 'tap', nombre: 'Tapones', valor: (m) => m.tap },
  { clave: 'ts', nombre: 'Tiro real', valor: tiroReal },
]

export type PerfilPercentiles = Record<EjeRadar['clave'], number>

/** Percentil de un jugador en cada eje del radar respecto a todos los de la web. */
export function perfilPercentiles(medias: Medias, todas: Medias[]): PerfilPercentiles {
  const perfil = {} as PerfilPercentiles
  for (const eje of EJES_RADAR) {
    perfil[eje.clave] = percentil(eje.valor(medias), todas.map(eje.valor))
  }
  return perfil
}

/** Puesto en la clasificación (1 = el mejor). Los empatados comparten puesto. */
export function puesto(valor: number, todos: number[]): number {
  return 1 + todos.filter((otro) => otro > valor).length
}
