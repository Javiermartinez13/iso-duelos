// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useIndice, useJugadores } from './useDatos'

function respuesta(estado: number, cuerpo: unknown = {}) {
  return Promise.resolve(new Response(JSON.stringify(cuerpo), { status: estado }))
}

const jugador = (slug: string) => ({ ficha: { slug, nombre: slug }, medias: { pj: 1 }, partidos: [], tiros: [] })

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useJugadores', () => {
  it('empieza cargando y termina con los datos', async () => {
    vi.stubGlobal('fetch', vi.fn(() => respuesta(200, jugador('uno'))))
    const { result } = renderHook(() => useJugadores(['uno']))
    expect(result.current.tipo).toBe('cargando')
    await waitFor(() => expect(result.current.tipo).toBe('listo'))
  })

  it('un 404 de un jugador es «no encontrado»', async () => {
    vi.stubGlobal('fetch', vi.fn(() => respuesta(404)))
    const { result } = renderHook(() => useJugadores(['no-existe']))
    await waitFor(() => expect(result.current.tipo).toBe('no-encontrado'))
  })

  it('un error del servidor se puede reintentar, y al reintentar se ve «cargando»', async () => {
    const pedir = vi.fn(() => respuesta(500))
    vi.stubGlobal('fetch', pedir)
    const { result } = renderHook(() => useJugadores(['falla']))
    await waitFor(() => expect(result.current.tipo).toBe('error'))

    let terminar: (valor: Response) => void = () => {}
    pedir.mockImplementation(() => new Promise<Response>((resolver) => (terminar = resolver)))
    act(() => {
      if (result.current.tipo === 'error') result.current.reintentar()
    })
    expect(result.current.tipo).toBe('cargando')
    await act(async () => terminar(new Response(JSON.stringify(jugador('falla')), { status: 200 })))
    await waitFor(() => expect(result.current.tipo).toBe('listo'))
  })

  it('datos con una forma inesperada son un error, no una pantalla en blanco', async () => {
    vi.stubGlobal('fetch', vi.fn(() => respuesta(200, { otra: 'cosa' })))
    const { result } = renderHook(() => useJugadores(['raro']))
    await waitFor(() => expect(result.current.tipo).toBe('error'))
  })
})

describe('useIndice', () => {
  it('si falta el índice es un error que se puede reintentar, no «jugador no encontrado»', async () => {
    vi.stubGlobal('fetch', vi.fn(() => respuesta(404)))
    const { result } = renderHook(() => useIndice())
    await waitFor(() => expect(result.current.tipo).toBe('error'))
  })
})
