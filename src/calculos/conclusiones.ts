import type { Medias, Tiro, Zona } from '../datos/tipos'
import { formatearNumero, formatearPorcentaje } from './formato'
import { tiroReal } from './tiroReal'
import { resumenPorZona, type ResumenZona } from './zonas'

export interface Contendiente {
  apellido: string
  medias: Medias
  tiros: Tiro[]
}

export interface Conclusion {
  frase: string
  /** De quién habla la frase; null si habla de los dos por igual. */
  lado: 'a' | 'b' | null
}

interface Candidata extends Conclusion {
  /** Cuánto llama la atención la diferencia (0-1, diferencia relativa). */
  peso: number
}

const MAXIMO_DE_FRASES = 5

// Umbrales: por debajo, la diferencia no es lo bastante clara para contarla.
const VOLUMEN_MINIMO_RELATIVO = 0.25
const VOLUMEN_MINIMO_ABSOLUTO = 0.8
const ACIERTO_MINIMO_PUNTOS = 5
const INTENTOS_MINIMOS_POR_PARTIDO = 1
const TIRO_REAL_EMPATE = 1.5

const LUGAR: Record<Zona, string> = {
  aro: 'bajo el aro',
  pintura: 'en la pintura',
  media: 'a media distancia',
  esquina: 'desde la esquina',
  frontal: 'en el triple frontal',
  lejano: 'desde lejos',
  otra: 'desde otras zonas',
}

// Cómo contaría un cronista que alguien tira mucho más desde cada zona.
const MAS_VOLUMEN: Record<Zona, string> = {
  aro: 'termina muchas más jugadas bajo el aro',
  pintura: 'ataca mucho más la pintura',
  media: 'tira mucho más a media distancia',
  esquina: 'busca mucho más la esquina',
  frontal: 'lanza muchos más triples frontales',
  lejano: 'se atreve mucho más desde lejos',
  otra: 'tira mucho más desde otras zonas',
}

/**
 * Compara a dos jugadores y devuelve las diferencias más llamativas como frases
 * de crónica. Siempre incluye la comparación de eficiencia (tiro real).
 */
export function generarConclusiones(a: Contendiente, b: Contendiente): Conclusion[] {
  const candidatas = [
    ...diferenciasDeVolumen(a, b),
    ...diferenciasDeAcierto(a, b),
    ...diferenciasDeMedias(a, b),
  ]
  candidatas.sort((x, y) => y.peso - x.peso)
  const elegidas = candidatas.slice(0, MAXIMO_DE_FRASES - 1).map(({ frase, lado }) => ({ frase, lado }))
  return [...elegidas, fraseTiroReal(a, b)]
}

function diferenciasDeVolumen(a: Contendiente, b: Contendiente): Candidata[] {
  const zonasA = resumenPorZona(a.tiros, a.medias.pj)
  const zonasB = resumenPorZona(b.tiros, b.medias.pj)
  const candidatas: Candidata[] = []
  for (const zonaA of zonasA) {
    const zonaB = buscarZona(zonasB, zonaA.zona)
    const mayor = Math.max(zonaA.porPartido, zonaB.porPartido)
    const diferencia = Math.abs(zonaA.porPartido - zonaB.porPartido)
    if (mayor === 0 || diferencia < VOLUMEN_MINIMO_ABSOLUTO) {
      continue
    }
    const relativa = diferencia / mayor
    if (relativa < VOLUMEN_MINIMO_RELATIVO) {
      continue
    }
    const aTiraMas = zonaA.porPartido > zonaB.porPartido
    const [quien, mas, menos] = aTiraMas ? [a, zonaA, zonaB] : [b, zonaB, zonaA]
    candidatas.push({
      frase: `${quien.apellido} ${MAS_VOLUMEN[zonaA.zona]}: ${formatearNumero(mas.porPartido)} intentos por partido frente a ${formatearNumero(menos.porPartido)}.`,
      lado: aTiraMas ? 'a' : 'b',
      peso: relativa,
    })
  }
  return candidatas
}

function diferenciasDeAcierto(a: Contendiente, b: Contendiente): Candidata[] {
  const zonasA = resumenPorZona(a.tiros, a.medias.pj)
  const zonasB = resumenPorZona(b.tiros, b.medias.pj)
  const candidatas: Candidata[] = []
  for (const zonaA of zonasA) {
    const zonaB = buscarZona(zonasB, zonaA.zona)
    const ambosTiranLoSuficiente =
      zonaA.porPartido >= INTENTOS_MINIMOS_POR_PARTIDO && zonaB.porPartido >= INTENTOS_MINIMOS_POR_PARTIDO
    const diferencia = Math.abs(zonaA.pct - zonaB.pct)
    if (!ambosTiranLoSuficiente || diferencia < ACIERTO_MINIMO_PUNTOS) {
      continue
    }
    const aAciertaMas = zonaA.pct > zonaB.pct
    const [quien, mejor, peor] = aAciertaMas ? [a, zonaA, zonaB] : [b, zonaB, zonaA]
    candidatas.push({
      frase: `${quien.apellido} es más certero ${LUGAR[zonaA.zona]}: ${formatearPorcentaje(mejor.pct)} de acierto frente a ${formatearPorcentaje(peor.pct)}.`,
      lado: aAciertaMas ? 'a' : 'b',
      peso: diferencia / 100 + 0.2,
    })
  }
  return candidatas
}

function diferenciasDeMedias(a: Contendiente, b: Contendiente): Candidata[] {
  const comparaciones = [
    { valor: (m: Medias) => m.pts, minimo: 2, frase: (quien: string, x: string, y: string) => `${quien} anota más: ${x} puntos por partido frente a ${y}.` },
    { valor: (m: Medias) => m.reb, minimo: 1.5, frase: (quien: string, x: string, y: string) => `${quien} captura más rebotes: ${x} por partido frente a ${y}.` },
    { valor: (m: Medias) => m.ast, minimo: 1.5, frase: (quien: string, x: string, y: string) => `${quien} reparte más asistencias: ${x} por partido frente a ${y}.` },
  ]
  const candidatas: Candidata[] = []
  for (const comparacion of comparaciones) {
    const valorA = comparacion.valor(a.medias)
    const valorB = comparacion.valor(b.medias)
    const diferencia = Math.abs(valorA - valorB)
    if (diferencia < comparacion.minimo) {
      continue
    }
    const aGana = valorA > valorB
    const [quien, mayor, menor] = aGana ? [a, valorA, valorB] : [b, valorB, valorA]
    candidatas.push({
      frase: comparacion.frase(quien.apellido, formatearNumero(mayor), formatearNumero(menor)),
      lado: aGana ? 'a' : 'b',
      peso: diferencia / mayor,
    })
  }
  return candidatas
}

function fraseTiroReal(a: Contendiente, b: Contendiente): Conclusion {
  const tiroA = tiroReal(a.medias)
  const tiroB = tiroReal(b.medias)
  if (Math.abs(tiroA - tiroB) < TIRO_REAL_EMPATE) {
    const frase = `En tiro real están casi empatados: ${formatearPorcentaje(tiroA)} frente a ${formatearPorcentaje(tiroB)}.`
    return { frase, lado: null }
  }
  const aEsMejor = tiroA > tiroB
  const [quien, mejor, peor] = aEsMejor ? [a, tiroA, tiroB] : [b, tiroB, tiroA]
  const frase = `${quien.apellido} es más eficiente: ${formatearPorcentaje(mejor)} de tiro real frente a ${formatearPorcentaje(peor)}.`
  return { frase, lado: aEsMejor ? 'a' : 'b' }
}

function buscarZona(zonas: ResumenZona[], zona: Zona): ResumenZona {
  const encontrada = zonas.find((z) => z.zona === zona)
  if (encontrada === undefined) {
    throw new Error(`Falta la zona ${zona}`)
  }
  return encontrada
}
