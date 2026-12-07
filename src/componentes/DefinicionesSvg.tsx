/**
 * Filtros y tramas compartidos por todos los SVG de la página:
 * - «tinta» y «tinta-fina» deforman los bordes como una impresión en risografía.
 * - Las tramas imitan el semitono y el rayado de la tinta del jugador B.
 */
export function DefinicionesSvg() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="tinta" x="-3%" y="-3%" width="106%" height="106%">
          <feTurbulence type="fractalNoise" baseFrequency=".035 .06" numOctaves={3} seed={7} result="ruido" />
          <feDisplacementMap in="SourceGraphic" in2="ruido" scale={9} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="tinta-fina" x="-2%" y="-10%" width="104%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves={2} seed={3} result="ruido" />
          <feDisplacementMap in="SourceGraphic" in2="ruido" scale={3} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <pattern id="trama-negra" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
          <circle cx="4.5" cy="4.5" r="2.3" style={{ fill: 'var(--sobre-campo)' }} />
        </pattern>
        <pattern id="trama-pista" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="3.5" cy="3.5" r="1.05" style={{ fill: 'var(--pista)' }} opacity=".55" />
        </pattern>
        <pattern id="trama-derrota" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1.4" style={{ fill: 'var(--a)' }} />
        </pattern>
        <pattern id="rayado-b" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width="3.2" height="7" style={{ fill: 'var(--b)' }} />
        </pattern>
      </defs>
    </svg>
  )
}
