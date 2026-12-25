/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Jugador } from '../datos/tipos'
import { formatearPorcentaje } from './formato'
import { JUGADOR_EJEMPLO, TIRO_GUARDADO } from './tiroEjemplo'

const jugador = JSON.parse(readFileSync(`public/datos/jugadores/${JUGADOR_EJEMPLO}.json`, 'utf-8')) as Jugador

describe('Ejemplos de «Acerca de»', () => {
  it('el tiro que se explica existe en los datos publicados', () => {
    expect(jugador.tiros).toContainEqual(TIRO_GUARDADO)
  })

  it('la cuenta del tiro real usa las medias publicadas', () => {
    const { pts, tc_int, tl_int } = jugador.medias
    expect([pts, tc_int, tl_int]).toEqual([31.1, 19.4, 9])
    expect(formatearPorcentaje((pts / (2 * (tc_int + 0.44 * tl_int))) * 100)).toMatch(/^66,6/)
  })
})
