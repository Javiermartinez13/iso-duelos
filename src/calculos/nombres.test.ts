import { describe, expect, it } from 'vitest'
import type { Jugador } from '../datos/tipos'
import { distinguirApellidos } from './nombres'

function jugador(nombre: string, apellido: string): Jugador {
  return { ficha: { nombre, apellido } } as Jugador
}

describe('distinguirApellidos', () => {
  it('usa el nombre completo cuando los dos se apellidan igual', () => {
    const [a, b] = distinguirApellidos(jugador('Amen Thompson', 'Thompson'), jugador('Ausar Thompson', 'Thompson'))
    expect([a.ficha.apellido, b.ficha.apellido]).toEqual(['Amen Thompson', 'Ausar Thompson'])
  })

  it('no toca nada cuando los apellidos son distintos', () => {
    const a = jugador('Nikola Jokić', 'Jokić')
    const b = jugador('Luka Dončić', 'Dončić')
    expect(distinguirApellidos(a, b)).toEqual([a, b])
  })
})
