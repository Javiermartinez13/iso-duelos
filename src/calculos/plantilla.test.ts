/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Indice, JugadorResumen } from '../datos/tipos'
import { describirPlantilla, losDeMasMinutos, MINIMO_PARTIDOS, MINIMO_PUNTOS } from './plantilla'

const { jugadores } = JSON.parse(readFileSync('public/datos/indice.json', 'utf-8')) as Indice
const lista = [{ slug: 'a' }, { slug: 'b' }, { slug: 'c', anadido: true }] as JugadorResumen[]

describe('plantilla', () => {
  it('separa a los de más minutos de los añadidos', () => {
    expect(losDeMasMinutos(lista).map((j) => j.slug)).toEqual(['a', 'b'])
  })

  it('explica quién está, con la regla de los añadidos', () => {
    expect(describirPlantilla(lista)).toBe(
      'los 2 jugadores con más minutos y 1 que jugó menos, pero con al menos 30 partidos y 20 puntos de media',
    )
    expect(describirPlantilla(lista.slice(0, 2))).toBe('los 2 jugadores con más minutos')
  })

  it('los datos publicados son 150 jugadores y 8 añadidos que cumplen la regla', () => {
    const anadidos = jugadores.filter((j) => j.anadido)
    expect(losDeMasMinutos(jugadores)).toHaveLength(150)
    expect(anadidos).toHaveLength(8)
    for (const { medias } of anadidos) {
      expect(medias.pj).toBeGreaterThanOrEqual(MINIMO_PARTIDOS)
      expect(medias.pts).toBeGreaterThanOrEqual(MINIMO_PUNTOS)
    }
  })
})
