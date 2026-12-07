import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import type { JugadorResumen } from '../datos/tipos'
import { DUELOS_DESTACADOS } from './destacados'
import './pared-carteles.css'

const GIROS = [-1.8, 1.2, -0.8, 1.6, -1.2, 0.9]

/** Los duelos destacados como carteles pegados en una pared, cada uno con su corte. */
export function ParedCarteles({ jugadores }: { jugadores: JugadorResumen[] }) {
  const porSlug = new Map(jugadores.map((jugador) => [jugador.slug, jugador]))
  // Solo los duelos cuyos dos jugadores están en los datos, ya resueltos.
  const destacados = DUELOS_DESTACADOS.flatMap((duelo) => {
    const a = porSlug.get(duelo.a)
    const b = porSlug.get(duelo.b)
    return a && b ? [{ ...duelo, jugadorA: a, jugadorB: b }] : []
  })
  return (
    <ul className="carteles">
      {destacados.map((duelo, indice) => (
        <li key={`${duelo.a}-${duelo.b}`} style={{ '--giro': `${GIROS[indice % GIROS.length]}deg` } as CSSProperties}>
          <Link to={`/comparar/${duelo.a}/${duelo.b}`} className="cartelito">
            <span className="cartelito-a">{duelo.jugadorA.apellido}</span>
            <span className="cartelito-vs" aria-hidden="true">
              vs
            </span>
            <span className="solo-lector"> contra </span>
            <span className="cartelito-b">{duelo.jugadorB.apellido}</span>
            <span className="cartelito-titular">{duelo.titular}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
