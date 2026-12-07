// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { LimiteDeError } from './LimiteDeError'

function Rompe(): never {
  throw new Error('datos rotos')
}

describe('LimiteDeError', () => {
  it('si una página falla al pintar, muestra el aviso de error en vez de quedarse en blanco', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <MemoryRouter>
        <LimiteDeError>
          <Rompe />
        </LimiteDeError>
      </MemoryRouter>,
    )
    expect(screen.getByRole('alert').textContent).toContain('La imprenta se ha atascado')
  })
})
