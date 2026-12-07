import type { Tiro, Zona } from '../datos/tipos'

export const ZONAS_VISIBLES: Zona[] = ['aro', 'pintura', 'media', 'esquina', 'frontal']

export const NOMBRE_ZONA: Record<Zona, string> = {
  aro: 'Bajo el aro',
  pintura: 'Pintura',
  media: 'Media distancia',
  esquina: 'Triple de esquina',
  frontal: 'Triple frontal',
  lejano: 'Desde lejos',
  otra: 'Otra',
}

export interface ResumenZona {
  zona: Zona
  intentos: number
  anotados: number
  pct: number
  porPartido: number
}

export function resumenPorZona(tiros: Tiro[], partidos: number): ResumenZona[] {
  return ZONAS_VISIBLES.map((zona) => {
    const deLaZona = tiros.filter((tiro) => tiro[3] === zona)
    const anotados = deLaZona.filter((tiro) => tiro[2] === 1).length
    return {
      zona,
      intentos: deLaZona.length,
      anotados,
      pct: deLaZona.length === 0 ? 0 : redondear((anotados / deLaZona.length) * 100),
      porPartido: partidos === 0 ? 0 : redondear(deLaZona.length / partidos),
    }
  })
}

function redondear(valor: number): number {
  return Math.round(valor * 10) / 10
}
