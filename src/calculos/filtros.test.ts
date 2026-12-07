import { describe, expect, it } from 'vitest'
import type { Tiro } from '../datos/tipos'
import { filtrarTiros } from './filtros'

const tiros: Tiro[] = [
  [0, 10, 1, 'aro', 'bandeja'],
  [0, 100, 0, 'pintura', 'flotadora'],
  [100, 150, 1, 'media', 'suspension'],
  [220, 0, 0, 'esquina', 'suspension'],
  [0, 250, 1, 'frontal', 'suspension'],
]

describe('filtros del mapa de tiros', () => {
  it('sin filtros devuelve todo', () => {
    expect(filtrarTiros(tiros, 'todos', 'todos')).toHaveLength(5)
  })
  it('cerca del aro incluye aro y pintura', () => {
    expect(filtrarTiros(tiros, 'cerca', 'todos').map((t) => t[3])).toEqual(['aro', 'pintura'])
  })
  it('triples incluye esquina y frontal', () => {
    expect(filtrarTiros(tiros, 'triples', 'todos')).toHaveLength(2)
  })
  it('combina tipo y resultado', () => {
    expect(filtrarTiros(tiros, 'triples', 'anotados')).toEqual([[0, 250, 1, 'frontal', 'suspension']])
    expect(filtrarTiros(tiros, 'todos', 'fallados')).toHaveLength(2)
  })
})
