import { describe, expect, it } from 'vitest'
import type { JugadorResumen } from '../datos/tipos'
import { dueloAlAzar } from './dueloAlAzar'

// 100 jugadores: j0 mete 0 puntos, j1 mete 1...
const jugadores = Array.from({ length: 100 }, (_, i) => ({ slug: `j${i}`, medias: { pts: i } }) as JugadorResumen)

/** Sustituye a Math.random y devuelve estos valores en orden. */
function azarFijo(...valores: number[]): () => number {
  return () => valores.shift() ?? 0
}

describe('dueloAlAzar', () => {
  it('nunca enfrenta a un jugador consigo mismo', () => {
    for (let i = 0; i < 500; i++) {
      const [a, b] = dueloAlAzar(jugadores)
      expect(a.slug).not.toBe(b.slug)
    }
  })

  it('el rival está entre los 30 más parecidos en puntos', () => {
    const [a, masLejano] = dueloAlAzar(jugadores, azarFijo(0, 0.999))
    expect([a.slug, masLejano.slug]).toEqual(['j0', 'j30'])
  })

  it('cualquiera puede salir elegido, también el último', () => {
    expect(dueloAlAzar(jugadores, azarFijo(0.999, 0))[0].slug).toBe('j99')
  })

  it('no cambia el orden de la lista original', () => {
    dueloAlAzar(jugadores)
    expect(jugadores[0].slug).toBe('j0')
  })
})
