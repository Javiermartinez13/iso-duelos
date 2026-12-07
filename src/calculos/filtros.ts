import type { Tiro, Zona } from '../datos/tipos'

export type TipoDeTiro = 'todos' | 'cerca' | 'media' | 'triples'
export type Resultado = 'todos' | 'anotados' | 'fallados'

export const ZONAS_POR_TIPO: Record<Exclude<TipoDeTiro, 'todos'>, Zona[]> = {
  cerca: ['aro', 'pintura'],
  media: ['media'],
  triples: ['esquina', 'frontal', 'lejano'],
}

export function filtrarTiros(tiros: Tiro[], tipo: TipoDeTiro, resultado: Resultado): Tiro[] {
  return tiros.filter((tiro) => cumpleTipo(tiro, tipo) && cumpleResultado(tiro, resultado))
}

function cumpleTipo(tiro: Tiro, tipo: TipoDeTiro): boolean {
  if (tipo === 'todos') {
    return true
  }
  return ZONAS_POR_TIPO[tipo].includes(tiro[3])
}

function cumpleResultado(tiro: Tiro, resultado: Resultado): boolean {
  if (resultado === 'anotados') {
    return tiro[2] === 1
  }
  if (resultado === 'fallados') {
    return tiro[2] === 0
  }
  return true
}
