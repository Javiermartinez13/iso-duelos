import type { ReactNode } from 'react'
import type { Jugador } from '../datos/tipos'
import { formatearNumero } from '../calculos/formato'
import { MarcaPartidos } from './MarcaPartidos'

interface Fila {
  nombre: string
  a: ReactNode
  b: ReactNode
}

function cifra(texto: string | number) {
  return <span className="cifra">{texto}</span>
}

function partidos({ ficha, medias }: Jugador) {
  if (ficha.anadido) {
    return <MarcaPartidos partidos={medias.pj} />
  }
  return cifra(medias.pj)
}

/** «Medidas oficiales del combate»: la tabla de pesaje de los carteles de boxeo. */
export function Medidas({ a, b }: { a: Jugador; b: Jugador }) {
  const filas: Fila[] = [
    { nombre: 'Dorsal', a: cifra(a.ficha.dorsal || '—'), b: cifra(b.ficha.dorsal || '—') },
    { nombre: 'Equipo', a: a.ficha.equipo_nombre, b: b.ficha.equipo_nombre },
    { nombre: 'Posición', a: a.ficha.posicion, b: b.ficha.posicion },
    { nombre: 'Altura', a: <>{cifra(formatearNumero(a.ficha.altura, 2))} m</>, b: <>{cifra(formatearNumero(b.ficha.altura, 2))} m</> },
    { nombre: 'Edad', a: <>{cifra(a.ficha.edad)} años</>, b: <>{cifra(b.ficha.edad)} años</> },
    { nombre: 'País', a: a.ficha.pais, b: b.ficha.pais },
    { nombre: 'Partidos', a: partidos(a), b: partidos(b) },
    { nombre: 'Minutos', a: <>{cifra(formatearNumero(a.medias.min))} por partido</>, b: <>{cifra(formatearNumero(b.medias.min))} por partido</> },
  ]
  return (
    <dl className="medidas">
      {filas.map((fila, indice) => (
        <div key={fila.nombre} style={{ gridRow: indice + 1 }}>
          <dt>{fila.nombre}</dt>
          <dd className="valor-a">
            <span className="solo-lector">{a.ficha.nombre}: </span>
            {fila.a}
          </dd>
          <dd className="valor-b">
            <span className="solo-lector">{b.ficha.nombre}: </span>
            {fila.b}
          </dd>
        </div>
      ))}
    </dl>
  )
}
