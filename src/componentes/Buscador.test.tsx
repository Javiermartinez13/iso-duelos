// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { JugadorResumen } from '../datos/tipos'
import { Buscador } from './Buscador'

const jugadores = [
  { slug: 'nikola-jokic', nombre: 'Nikola Jokić', equipo: 'DEN', dorsal: '15', medias: { pts: 27.7 } },
  { slug: 'nikola-vucevic', nombre: 'Nikola Vučević', equipo: 'CHI', dorsal: '9', medias: { pts: 18 } },
] as JugadorResumen[]

afterEach(cleanup)

describe('Buscador', () => {
  it('con flechas y Enter elige la opción activa', async () => {
    const elegir = vi.fn()
    render(<Buscador jugadores={jugadores} etiqueta="Busca" alElegir={elegir} />)
    await userEvent.type(screen.getByRole('combobox', { name: 'Busca' }), 'nikola')
    expect(screen.getAllByRole('option')).toHaveLength(2)
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(elegir).toHaveBeenCalledWith(jugadores[1])
  })

  it('Escape cierra la lista', async () => {
    render(<Buscador jugadores={jugadores} etiqueta="Busca" alElegir={() => {}} />)
    const campo = screen.getByRole('combobox', { name: 'Busca' })
    await userEvent.type(campo, 'jok{Escape}')
    expect(campo.getAttribute('aria-expanded')).toBe('false')
  })

  it('sin resultados avisa fuera de la lista y la flecha no deja un estado inválido', async () => {
    render(<Buscador jugadores={jugadores} etiqueta="Busca" alElegir={() => {}} />)
    const campo = screen.getByRole('combobox', { name: 'Busca' })
    await userEvent.type(campo, 'zzz{ArrowDown}')
    expect(screen.getByRole('status').textContent).toContain('Ningún jugador')
    expect(screen.getByRole('status').textContent).toContain('los 2 jugadores con más minutos')
    expect(screen.queryAllByRole('option')).toHaveLength(0)
    expect(campo.getAttribute('aria-activedescendant')).toBeNull()
  })

  it('no ofrece al jugador excluido', async () => {
    render(<Buscador jugadores={jugadores} etiqueta="Busca" excluir="nikola-jokic" alElegir={() => {}} />)
    await userEvent.type(screen.getByRole('combobox', { name: 'Busca' }), 'nikola')
    expect(screen.getAllByRole('option')).toHaveLength(1)
  })
})
