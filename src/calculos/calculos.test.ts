import { describe, expect, it } from 'vitest'
import type { Medias, Tiro } from '../datos/tipos'
import { formatearFecha, formatearFechaLarga, formatearNumero, formatearPorcentaje } from './formato'
import { tiroReal } from './tiroReal'
import { percentil, perfilPercentiles, puesto } from './percentiles'
import { resumenPorZona } from './zonas'
import { agruparEnCeldas } from './celdas'
import { filasCaraACara } from './caraACara'
import { buscarJugadores } from './buscar'

const mediasBase: Medias = {
  pj: 10, min: 34, pts: 31.1, reb: 4.3, reb_of: 0.8, reb_def: 3.5, ast: 6.6, rob: 1.4, tap: 0.8, per: 2.2,
  faltas: 2, tc_ani: 10.7, tc_int: 19.4, tc_pct: 55.3, t3_ani: 1.7, t3_int: 4.4, t3_pct: 38.6,
  tl_ani: 7.9, tl_int: 9.0, tl_pct: 87.9, mas_menos: 11.6,
}

describe('formato español', () => {
  it('usa coma decimal y un decimal', () => {
    expect(formatearNumero(31.1)).toBe('31,1')
    expect(formatearNumero(4)).toBe('4,0')
  })
  it('permite cero decimales', () => {
    expect(formatearNumero(1321, 0)).toBe('1321')
  })
  it('fecha larga en español', () => {
    expect(formatearFechaLarga('2026-04-12')).toBe('12 de abril de 2026')
  })
  it('fecha corta en español', () => {
    expect(formatearFecha('2026-04-10')).toBe('10 abr')
  })
  it('porcentaje con espacio fino antes del signo', () => {
    expect(formatearPorcentaje(55.3)).toBe('55,3 %')
  })
})

describe('tiro real (TS%)', () => {
  it('puntos / (2 × (intentos de campo + 0,44 × tiros libres))', () => {
    // 31,1 / (2 × (19,4 + 0,44 × 9,0)) = 66,6 %
    expect(tiroReal(mediasBase)).toBeCloseTo(66.6, 1)
  })
  it('sin intentos es 0', () => {
    expect(tiroReal({ ...mediasBase, pts: 0, tc_int: 0, tl_int: 0 })).toBe(0)
  })
})

describe('percentil', () => {
  const valores = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  it('el máximo es 100', () => {
    expect(percentil(10, valores)).toBe(100)
  })
  it('porcentaje de valores menores o iguales', () => {
    expect(percentil(5, valores)).toBe(50)
  })
  it('lista vacía devuelve 0', () => {
    expect(percentil(5, [])).toBe(0)
  })
})

describe('resumen por zona', () => {
  const tiros: Tiro[] = [
    [0, 10, 1, 'aro', 'bandeja'],
    [0, 12, 0, 'aro', 'bandeja'],
    [0, 14, 1, 'aro', 'mate'],
    [220, 0, 1, 'esquina', 'suspension'],
  ]
  it('cuenta intentos, anotados, porcentaje e intentos por partido', () => {
    const resumen = resumenPorZona(tiros, 2)
    const aro = resumen.find((z) => z.zona === 'aro')
    expect(aro).toEqual({ zona: 'aro', intentos: 3, anotados: 2, pct: 66.7, porPartido: 1.5 })
  })
  it('incluye las zonas sin tiros con cero', () => {
    const media = resumenPorZona(tiros, 2).find((z) => z.zona === 'media')
    expect(media).toEqual({ zona: 'media', intentos: 0, anotados: 0, pct: 0, porPartido: 0 })
  })
})

describe('celdas del mapa de tiros', () => {
  it('agrupa los tiros en cuadrados del tamaño dado', () => {
    const tiros: Tiro[] = [
      [1, 1, 1, 'aro', 'bandeja'],
      [5, 9, 0, 'aro', 'bandeja'],
      [25, 1, 1, 'aro', 'bandeja'],
    ]
    const celdas = agruparEnCeldas(tiros, 20)
    expect(celdas).toHaveLength(2)
    expect(celdas).toContainEqual({ x: 0, y: 0, intentos: 2, anotados: 1 })
    expect(celdas).toContainEqual({ x: 20, y: 0, intentos: 1, anotados: 1 })
  })
  it('las coordenadas negativas caen en su celda', () => {
    const celdas = agruparEnCeldas([[-1, -1, 0, 'aro', 'bandeja']], 20)
    expect(celdas[0]).toMatchObject({ x: -20, y: -20 })
  })
})

describe('filas del cara a cara', () => {
  it('marca ganador al que tiene más', () => {
    const b = { ...mediasBase, pts: 27.7 }
    const puntos = filasCaraACara(mediasBase, b).find((f) => f.clave === 'pts')
    expect(puntos?.ganador).toBe('a')
  })
  it('en pérdidas gana quien tiene menos', () => {
    const b = { ...mediasBase, per: 3.7 }
    const perdidas = filasCaraACara(mediasBase, b).find((f) => f.clave === 'per')
    expect(perdidas?.ganador).toBe('a')
  })
  it('empate cuando el valor mostrado es igual', () => {
    const b = { ...mediasBase, rob: 1.44 }
    const robos = filasCaraACara(mediasBase, b).find((f) => f.clave === 'rob')
    expect(robos?.ganador).toBe('empate')
  })
  it('la escala de cada fila va de cero al máximo de la fila (o 100 en porcentajes)', () => {
    const filas = filasCaraACara(mediasBase, { ...mediasBase, pts: 27.7 })
    expect(filas.find((f) => f.clave === 'pts')?.maximo).toBe(31.1)
    expect(filas.find((f) => f.clave === 'tc_pct')?.maximo).toBe(100)
  })
})

describe('buscador', () => {
  const jugadores = [
    { nombre: 'Nikola Jokić', equipo: 'DEN' },
    { nombre: 'Nikola Vučević', equipo: 'CHI' },
    { nombre: 'Shai Gilgeous-Alexander', equipo: 'OKC' },
  ]
  it('ignora tildes y mayúsculas', () => {
    expect(buscarJugadores('jokic', jugadores).map((j) => j.nombre)).toEqual(['Nikola Jokić'])
  })
  it('primero los que empiezan por el texto', () => {
    const nombres = buscarJugadores('ale', jugadores).map((j) => j.nombre)
    expect(nombres).toEqual(['Shai Gilgeous-Alexander'])
  })
  it('busca también por equipo', () => {
    expect(buscarJugadores('okc', jugadores)).toHaveLength(1)
  })
  it('texto vacío no devuelve nada', () => {
    expect(buscarJugadores('  ', jugadores)).toEqual([])
  })
})

describe('perfil de percentiles', () => {
  it('el mejor anotador de la lista tiene percentil 100 en puntos', () => {
    const otros = [10, 15, 20].map((pts) => ({ ...mediasBase, pts }))
    const perfil = perfilPercentiles(mediasBase, [...otros, mediasBase])
    expect(perfil.pts).toBe(100)
    expect(perfil.reb).toBe(100) // todos tienen los mismos rebotes
  })
})

describe('puesto', () => {
  it('el mayor es el número 1', () => {
    expect(puesto(10, [3, 10, 7])).toBe(1)
  })
  it('cuenta cuántos tienen más', () => {
    expect(puesto(3, [3, 10, 7])).toBe(3)
  })
  it('los empatados comparten puesto', () => {
    expect(puesto(7, [7, 10, 7])).toBe(2)
  })
})
