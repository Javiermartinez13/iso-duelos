import type { Lado } from './MapaTiros'

const TINTA = { a: 'var(--a)', b: 'var(--b)' }

/** Muestras pequeñas para las leyendas: cada jugador tiene su tinta y su forma. */
export function MarcaBarra({ lado }: { lado: Lado }) {
  return (
    <svg width="22" height="16" aria-hidden="true">
      <rect x="1" y="1" width="20" height="14" style={{ fill: TINTA[lado] }} />
    </svg>
  )
}

export function MarcaAnotado({ lado }: { lado: Lado }) {
  return (
    <svg width="16" height="16" aria-hidden="true">
      {lado === 'a' ? <circle cx="8" cy="8" r="6" style={{ fill: TINTA.a }} /> : <rect x="2" y="2" width="12" height="12" style={{ fill: TINTA.b }} />}
    </svg>
  )
}

export function MarcaIntento({ lado }: { lado: Lado }) {
  return (
    <svg width="16" height="16" aria-hidden="true">
      {lado === 'a' ? (
        <circle cx="8" cy="8" r="5.5" fill="none" strokeWidth="2" style={{ stroke: TINTA.a }} />
      ) : (
        <rect x="2.5" y="2.5" width="11" height="11" fill="none" strokeWidth="2" style={{ stroke: TINTA.b }} />
      )}
    </svg>
  )
}

export function MarcaArea({ lado }: { lado: Lado }) {
  return (
    <svg width="22" height="16" aria-hidden="true">
      {lado === 'a' ? (
        <rect x="1" y="1" width="20" height="14" style={{ fill: TINTA.a }} />
      ) : (
        <rect x="1" y="1" width="20" height="14" fill="url(#rayado-b)" strokeWidth="2" strokeDasharray="4 3" style={{ stroke: TINTA.b }} />
      )}
    </svg>
  )
}
