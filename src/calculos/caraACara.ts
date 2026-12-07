import type { Medias } from '../datos/tipos'
import { tiroReal } from './tiroReal'

export type Ganador = 'a' | 'b' | 'empate'

export interface FilaCaraACara {
  clave: string
  nombre: string
  detalle: string
  a: number
  b: number
  esPorcentaje: boolean
  /** La barra llega al borde cuando vale `maximo`. */
  maximo: number
  ganador: Ganador
}

interface Metrica {
  clave: string
  nombre: string
  detalle: string
  valor: (medias: Medias) => number
  esPorcentaje: boolean
  menosEsMejor: boolean
}

const METRICAS: Metrica[] = [
  { clave: 'pts', nombre: 'Puntos', detalle: 'por partido', valor: (m) => m.pts, esPorcentaje: false, menosEsMejor: false },
  { clave: 'reb', nombre: 'Rebotes', detalle: 'por partido', valor: (m) => m.reb, esPorcentaje: false, menosEsMejor: false },
  { clave: 'ast', nombre: 'Asistencias', detalle: 'por partido', valor: (m) => m.ast, esPorcentaje: false, menosEsMejor: false },
  { clave: 'rob', nombre: 'Robos', detalle: 'por partido', valor: (m) => m.rob, esPorcentaje: false, menosEsMejor: false },
  { clave: 'tap', nombre: 'Tapones', detalle: 'por partido', valor: (m) => m.tap, esPorcentaje: false, menosEsMejor: false },
  { clave: 'per', nombre: 'Pérdidas', detalle: 'por partido, menos es mejor', valor: (m) => m.per, esPorcentaje: false, menosEsMejor: true },
  { clave: 'ts', nombre: 'Tiro real', detalle: '% TS', valor: tiroReal, esPorcentaje: true, menosEsMejor: false },
  { clave: 'tc_pct', nombre: 'Tiros de campo', detalle: '% de acierto', valor: (m) => m.tc_pct, esPorcentaje: true, menosEsMejor: false },
  { clave: 't3_pct', nombre: 'Triples', detalle: '% de acierto', valor: (m) => m.t3_pct, esPorcentaje: true, menosEsMejor: false },
  { clave: 'tl_pct', nombre: 'Tiros libres', detalle: '% de acierto', valor: (m) => m.tl_pct, esPorcentaje: true, menosEsMejor: false },
]

export function filasCaraACara(a: Medias, b: Medias): FilaCaraACara[] {
  return METRICAS.map((metrica) => {
    // Se compara el valor tal y como se muestra (un decimal) para no dar
    // ganador en filas que en pantalla se ven empatadas.
    const valorA = unDecimal(metrica.valor(a))
    const valorB = unDecimal(metrica.valor(b))
    return {
      clave: metrica.clave,
      nombre: metrica.nombre,
      detalle: metrica.detalle,
      a: valorA,
      b: valorB,
      esPorcentaje: metrica.esPorcentaje,
      maximo: metrica.esPorcentaje ? 100 : Math.max(valorA, valorB),
      ganador: elegirGanador(valorA, valorB, metrica.menosEsMejor),
    }
  })
}

function elegirGanador(a: number, b: number, menosEsMejor: boolean): Ganador {
  if (a === b) {
    return 'empate'
  }
  const aEsMayor = a > b
  if (menosEsMejor) {
    return aEsMayor ? 'b' : 'a'
  }
  return aEsMayor ? 'a' : 'b'
}

function unDecimal(valor: number): number {
  return Math.round(valor * 10) / 10
}
