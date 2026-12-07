import type { Jugador } from '../datos/tipos'
import type { Lado } from './MapaTiros'
import { formatearFecha, formatearNumero } from '../calculos/formato'

const PARTIDOS = 12
const ANCHO = 400
const ALTO = 120
const IZQUIERDA = 30
const DERECHA = 8
const ARRIBA = 8
const ABAJO = 22

/** Puntos en los 12 últimos partidos de cada uno, con la misma escala para los dos. */
export function Tendencia({ a, b }: { a: Jugador; b: Jugador }) {
  const ultimosA = a.partidos.slice(-PARTIDOS)
  const ultimosB = b.partidos.slice(-PARTIDOS)
  const maximo = Math.max(...ultimosA.map((p) => p.pts), ...ultimosB.map((p) => p.pts), 10)
  const techo = Math.ceil(maximo / 10) * 10
  return (
    <section className="tendencia" aria-labelledby="titulo-tendencia">
      <h2 className="titulo" id="titulo-tendencia">
        Últimos 12
      </h2>
      <p className="nota">Puntos en sus 12 últimos partidos de la temporada, del más antiguo al último. Misma escala para los dos.</p>
      <MiniGrafico jugador={a} lado="a" techo={techo} />
      <MiniGrafico jugador={b} lado="b" techo={techo} />
    </section>
  )
}

function MiniGrafico({ jugador, lado, techo }: { jugador: Jugador; lado: Lado; techo: number }) {
  const partidos = jugador.partidos.slice(-PARTIDOS)
  const media = partidos.reduce((suma, p) => suma + p.pts, 0) / partidos.length
  const x = (indice: number) => IZQUIERDA + (indice * (ANCHO - IZQUIERDA - DERECHA)) / (PARTIDOS - 1)
  const y = (valor: number) => ARRIBA + (ALTO - ARRIBA - ABAJO) * (1 - valor / techo)
  const linea = partidos.map((p, i) => `${x(i).toFixed(1)},${y(p.pts).toFixed(1)}`).join(' ')
  return (
    <div className="bloque-tendencia">
      <h3>
        {jugador.ficha.apellido}
        <span>media de {formatearNumero(media)} (línea punteada)</span>
      </h3>
      <svg className="mini-grafico" viewBox={`0 0 ${ANCHO} ${ALTO}`} role="group" aria-label={`Puntos de ${jugador.ficha.nombre} en sus ${partidos.length} últimos partidos: ${partidos.map((p) => p.pts).join(', ')}. Media ${formatearNumero(media)}.`}>
        {[0, techo / 2, techo].map((valor) => (
          <g key={valor}>
            <line className={valor === 0 ? 'base' : 'guia'} x1={IZQUIERDA} x2={ANCHO - DERECHA} y1={y(valor)} y2={y(valor)} />
            <text className="eje-texto" x={IZQUIERDA - 6} y={y(valor) + 5} textAnchor="end">
              {valor}
            </text>
          </g>
        ))}
        <line className="media" x1={IZQUIERDA} x2={ANCHO - DERECHA} y1={y(media)} y2={y(media)} />
        <polyline className={`trazo trazo-${lado}`} points={linea} />
        {partidos.map((partido, indice) => (
          <g key={partido.fecha}>
            {lado === 'a' ? (
              <circle className="punto punto-a" cx={x(indice)} cy={y(partido.pts)} r="5.5" />
            ) : (
              <rect className="punto punto-b" x={x(indice) - 5} y={y(partido.pts) - 5} width="10" height="10" />
            )}
            <circle
              className="diana"
                role="img"
              cx={x(indice)}
              cy={y(partido.pts)}
              r="13"
              tabIndex={0}
              data-tip={`${jugador.ficha.apellido}: ${partido.pts} puntos\n${formatearFecha(partido.fecha)} ${partido.local ? 'contra' : 'en casa de'} ${partido.rival}`}
              aria-label={`${formatearFecha(partido.fecha)}, ${partido.pts} puntos ${partido.local ? 'contra' : 'en casa de'} ${partido.rival}`}
            />
          </g>
        ))}
        <text className="eje-texto" x={IZQUIERDA} y={ALTO - 2}>
          más antiguo
        </text>
        <text className="eje-texto" x={ANCHO - DERECHA} y={ALTO - 2} textAnchor="end">
          último
        </text>
      </svg>
    </div>
  )
}
