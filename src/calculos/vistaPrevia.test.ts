import { describe, expect, it } from 'vitest'
import html from '../../index.html?raw'
import type { Indice } from '../datos/tipos'
import { paginasConVistaPrevia, ponerVistaPrevia } from './vistaPrevia'

const indice = {
  temporada: '2025-26',
  jugadores: [
    { slug: 'luka-doncic', nombre: 'Luka Dončić', equipo_nombre: 'Los Angeles Lakers', medias: { pts: 33.5, reb: 7.7, ast: 8.3 } },
    { slug: 'jalen-brunson', nombre: 'Jalen Brunson', equipo_nombre: 'New York Knicks', medias: { pts: 26, reb: 3.3, ast: 6.8 } },
  ],
} as Indice

describe('paginasConVistaPrevia', () => {
  it('incluye las páginas fijas, una por jugador y una por duelo destacado', () => {
    const rutas = paginasConVistaPrevia(indice, [{ a: 'luka-doncic', b: 'jalen-brunson' }]).map((p) => p.ruta)
    expect(rutas).toEqual(['comparar', 'acerca', 'jugador/luka-doncic', 'jugador/jalen-brunson', 'comparar/luka-doncic/jalen-brunson'])
  })

  it('describe al jugador con sus medias en formato español', () => {
    const ficha = paginasConVistaPrevia(indice, []).find((p) => p.ruta === 'jugador/luka-doncic')
    expect(ficha?.titulo).toBe('Luka Dončić · ISO')
    expect(ficha?.descripcion).toContain('33,5 puntos, 7,7 rebotes y 8,3 asistencias')
  })

  it('avisa si un duelo destacado usa un jugador que no existe', () => {
    expect(() => paginasConVistaPrevia(indice, [{ a: 'luka-doncic', b: 'nadie' }])).toThrow('nadie')
  })
})

describe('ponerVistaPrevia', () => {
  const pagina = { ruta: 'jugador/x', titulo: 'A "B" & C', descripcion: 'Cuesta $1' }

  it('cambia título, descripción y dirección, con los caracteres especiales escapados', () => {
    const salida = ponerVistaPrevia(html, pagina, 'https://ejemplo.es/iso/')
    expect(salida).toContain('<title>A &quot;B&quot; &amp; C</title>')
    expect(salida).toContain('<meta property="og:title" content="A &quot;B&quot; &amp; C" />')
    expect(salida).toContain('<meta name="description" content="Cuesta $1" />')
    expect(salida).toContain('<meta property="og:description" content="Cuesta $1" />')
    expect(salida).toContain('<meta property="og:url" content="https://ejemplo.es/iso/jugador/x" />')
  })

  it('falla si el HTML no tiene alguna de las etiquetas', () => {
    expect(() => ponerVistaPrevia('<title>x</title>', pagina, '/')).toThrow('description')
  })
})
