import { CORTE, FONDO } from './medidasPista'

/** Las líneas de la pista, impresas a una tinta. Va dentro de un <svg> con VIEWBOX. */
export function LineasPista() {
  return (
    <>
      <rect className="suelo" x="-250" y={FONDO} width="500" height={CORTE - FONDO} />
      <rect className="pintura" x="-80" y={FONDO} width="160" height="190" />
      <g className="lineas">
        <path d={`M-250 ${CORTE}V${FONDO}H250V${CORTE}`} />
        <rect x="-80" y={FONDO} width="160" height="190" />
        <path d="M-60 142.5A60 60 0 0 0 60 142.5" />
        <path className="discontinua" d="M-60 142.5A60 60 0 0 1 60 142.5" />
        <path d="M-40 -7.5V0A40 40 0 0 0 40 0V-7.5" />
        <path d="M-220 -47.5V89.48A237.5 237.5 0 0 0 220 89.48V-47.5" />
        <line x1="-30" y1="-7.5" x2="30" y2="-7.5" strokeWidth="4" />
        <circle cx="0" cy="0" r="7.5" />
      </g>
      <line className="corte" x1="-250" y1={CORTE} x2="250" y2={CORTE} />
    </>
  )
}
