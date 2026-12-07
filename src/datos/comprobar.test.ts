import { describe, expect, it } from 'vitest'
import { comprobarIndice, comprobarJugador, DatosInvalidos } from './comprobar'

const jugadorBueno = { ficha: { slug: 'a', nombre: 'A' }, medias: { pj: 1 }, partidos: [], tiros: [] }

describe('comprobación de la forma de los JSON', () => {
  it('acepta un jugador con todas sus partes', () => {
    expect(comprobarJugador(jugadorBueno)).toBe(jugadorBueno)
  })
  it('rechaza un jugador sin tiros', () => {
    expect(() => comprobarJugador({ ...jugadorBueno, tiros: undefined })).toThrow(DatosInvalidos)
  })
  it('rechaza algo que no es un objeto', () => {
    expect(() => comprobarJugador('<html>')).toThrow(DatosInvalidos)
  })
  it('acepta un índice con su lista de jugadores', () => {
    const indice = { temporada: '2025-26', actualizado: '2026-04-12', jugadores: [] }
    expect(comprobarIndice(indice)).toBe(indice)
  })
  it('rechaza un índice sin jugadores', () => {
    expect(() => comprobarIndice({ temporada: '2025-26' })).toThrow(DatosInvalidos)
  })
})
