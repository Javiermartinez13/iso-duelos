import { describe, expect, it } from 'vitest'
import type { Medias, Tiro, Zona } from '../datos/tipos'
import { generarConclusiones, type Contendiente } from './conclusiones'

/** Crea tiros de mentira con los intentos y anotados que se piden por zona. */
function tirosPorZona(zonas: Partial<Record<Zona, [number, number]>>): Tiro[] {
  const tiros: Tiro[] = []
  for (const [zona, [intentos, anotados]] of Object.entries(zonas) as [Zona, [number, number]][]) {
    for (let i = 0; i < intentos; i++) {
      tiros.push([0, 0, i < anotados ? 1 : 0, zona, 'suspension'])
    }
  }
  return tiros
}

const mediasSga: Medias = {
  pj: 68, min: 33.2, pts: 31.1, reb: 4.3, reb_of: 0.6, reb_def: 3.7, ast: 6.6, rob: 1.4, tap: 0.8, per: 2.2,
  faltas: 2.0, tc_ani: 10.7, tc_int: 19.4, tc_pct: 55.3, t3_ani: 1.7, t3_int: 4.4, t3_pct: 38.6,
  tl_ani: 7.9, tl_int: 9.0, tl_pct: 87.9, mas_menos: 11.6,
}
const mediasJokic: Medias = {
  pj: 65, min: 34.8, pts: 27.7, reb: 12.9, reb_of: 2.8, reb_def: 10.1, ast: 10.7, rob: 1.4, tap: 0.8, per: 3.7,
  faltas: 2.8, tc_ani: 9.9, tc_int: 17.4, tc_pct: 56.9, t3_ani: 1.7, t3_int: 4.5, t3_pct: 38.0,
  tl_ani: 6.2, tl_int: 7.4, tl_pct: 83.1, mas_menos: 8.5,
}

// Recuentos reales de la temporada 2025-26 (stats.nba.com).
const sga: Contendiente = {
  apellido: 'Gilgeous-Alexander',
  medias: mediasSga,
  tiros: tirosPorZona({ aro: [365, 260], pintura: [303, 161], media: [355, 195], frontal: [280, 109], esquina: [18, 6] }),
}
const jokic: Contendiente = {
  apellido: 'Jokić',
  medias: mediasJokic,
  tiros: tirosPorZona({ aro: [325, 239], pintura: [394, 227], media: [118, 66], frontal: [277, 102], esquina: [18, 10] }),
}

function frasesDe(a: Contendiente, b: Contendiente): string[] {
  return generarConclusiones(a, b).map((c) => c.frase)
}

describe('conclusiones automáticas', () => {
  const frases = frasesDe(sga, jokic)

  it('cada conclusión sabe de qué jugador habla', () => {
    for (const { frase, lado } of generarConclusiones(sga, jokic)) {
      if (frase.startsWith('Gilgeous-Alexander')) {
        expect(lado).toBe('a')
      } else if (frase.startsWith('Jokić')) {
        expect(lado).toBe('b')
      } else {
        expect(lado).toBeNull()
      }
    }
  })

  it('genera entre 3 y 5 frases', () => {
    expect(frases.length).toBeGreaterThanOrEqual(3)
    expect(frases.length).toBeLessThanOrEqual(5)
  })

  it('detecta la gran diferencia de volumen en media distancia', () => {
    expect(frases).toContain('Gilgeous-Alexander tira mucho más a media distancia: 5,2 intentos por partido frente a 1,8.')
  })

  it('detecta las diferencias grandes de rebotes y asistencias', () => {
    expect(frases.some((f) => f.startsWith('Jokić captura más rebotes'))).toBe(true)
    expect(frases.some((f) => f.startsWith('Jokić reparte más asistencias'))).toBe(true)
  })

  it('cada zona tiene su propia manera de decirlo (no siempre «tira mucho más»)', () => {
    expect(frases).toContain('Jokić ataca mucho más la pintura: 6,1 intentos por partido frente a 4,5.')
  })

  it('no saca conclusiones de zonas con muy pocos tiros (esquina: 0,3 por partido)', () => {
    expect(frases.some((f) => f.includes('esquina'))).toBe(false)
  })

  it('las frases empiezan en mayúscula y terminan en punto', () => {
    for (const frase of frases) {
      expect(frase[0]).toBe(frase[0].toUpperCase())
      expect(frase.endsWith('.')).toBe(true)
    }
  })

  it('cuando el tiro real es casi igual lo dice como empate', () => {
    const gemelo: Contendiente = { ...jokic, apellido: 'Gemelo', medias: { ...mediasSga, pts: 31.2 } }
    const empate = frasesDe(sga, gemelo)
    expect(empate.some((f) => f.startsWith('En tiro real están casi empatados'))).toBe(true)
  })

  it('dos jugadores idénticos no dan diferencias inventadas', () => {
    const copia: Contendiente = { ...sga, apellido: 'Copia' }
    const iguales = frasesDe(sga, copia)
    expect(iguales.length).toBeGreaterThanOrEqual(1)
    expect(iguales.every((f) => !f.includes('mucho más'))).toBe(true)
  })
})
