import { describe, expect, it } from 'vitest'
import type { JugadorResumen } from '../datos/tipos'
import { lider } from './lideres'

function jugador(nombre: string, pts: number): JugadorResumen {
  return { nombre, medias: { pts } } as JugadorResumen
}

describe('líder de una estadística', () => {
  it('devuelve al que más tiene', () => {
    const lista = [jugador('A', 20), jugador('B', 33.5), jugador('C', 31.1)]
    expect(lider(lista, (m) => m.pts)?.nombre).toBe('B')
  })
  it('en empate se queda con el primero', () => {
    const lista = [jugador('A', 30), jugador('B', 30)]
    expect(lider(lista, (m) => m.pts)?.nombre).toBe('A')
  })
})

describe('líder de una lista vacía', () => {
  it('no hay líder', () => {
    expect(lider([], (m) => m.pts)).toBeUndefined()
  })
})
