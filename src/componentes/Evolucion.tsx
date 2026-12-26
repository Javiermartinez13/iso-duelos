import { useState } from 'react'
import type { Partido } from '../datos/tipos'
import { formatearFecha, formatearNumero } from '../calculos/formato'
import { useEsMovil } from './useEsMovil'
import { useVisto } from './useVisto'

type Estadistica = 'pts' | 'reb' | 'ast'

const OPCIONES: { clave: Estadistica; nombre: string; unidad: string }[] = [
  { clave: 'pts', nombre: 'Puntos', unidad: 'puntos' },
  { clave: 'reb', nombre: 'Rebotes', unidad: 'rebotes' },
  { clave: 'ast', nombre: 'Asistencias', unidad: 'asistencias' },
]

// En móvil el gráfico es más estrecho y alto, para que los textos se lean a tamaño real.
const FORMATO_ESCRITORIO = { ancho: 1000, alto: 300, izquierda: 44, derecha: 12, arriba: 16, abajo: 34, texto: 15 }
const FORMATO_MOVIL = { ancho: 360, alto: 260, izquierda: 34, derecha: 6, arriba: 14, abajo: 30, texto: 15 }

/** Partido a partido de toda la temporada: una barra por partido y la media como referencia. */
export function Evolucion({ partidos, apellido }: { partidos: Partido[]; apellido: string }) {
  if (partidos.length === 0) {
    return null
  }
  return <GraficoEvolucion partidos={partidos} apellido={apellido} />
}

function GraficoEvolucion({ partidos, apellido }: { partidos: Partido[]; apellido: string }) {
  const [estadistica, setEstadistica] = useState<Estadistica>('pts')
  const [referencia, visto] = useVisto<HTMLElement>()
  const formato = useEsMovil() ? FORMATO_MOVIL : FORMATO_ESCRITORIO
  const { ancho: ANCHO, alto: ALTO, izquierda: IZQUIERDA, derecha: DERECHA, arriba: ARRIBA, abajo: ABAJO } = formato
  const opcion = OPCIONES.find((o) => o.clave === estadistica) ?? OPCIONES[0]
  const valores = partidos.map((p) => p[estadistica])
  const media = valores.reduce((suma, v) => suma + v, 0) / valores.length
  const maximo = Math.max(...valores)
  const techo = Math.max(10, Math.ceil(maximo / 10) * 10)
  const anchoHueco = (ANCHO - IZQUIERDA - DERECHA) / partidos.length
  const y = (valor: number) => ARRIBA + (ALTO - ARRIBA - ABAJO) * (1 - valor / techo)
  const marcas = [0, techo / 2, techo]
  const mejor = partidos[valores.indexOf(maximo)]

  return (
    <section className={visto ? 'evolucion visto' : 'evolucion'} ref={referencia} aria-labelledby="titulo-evolucion" data-captura="evolucion">
      <div className="cabecera-bloque">
        <div>
          <h2 className="titulo" id="titulo-evolucion">
            Partido a partido
          </h2>
          <p className="nota">
            {opcion.nombre} en cada uno de sus {partidos.length} partidos, de octubre a abril. La línea punteada es su media ({formatearNumero(media)}); su mejor noche,{' '}
            {maximo} {opcion.unidad} el {formatearFecha(mejor.fecha)} {mejor.local ? 'contra' : 'en casa de'} {mejor.rival}.
          </p>
        </div>
        <div className="selector-vista" role="group" aria-label="Estadística del gráfico">
          {OPCIONES.map((o) => (
            <button key={o.clave} className="boton" type="button" aria-pressed={o.clave === estadistica} onClick={() => setEstadistica(o.clave)}>
              {o.nombre}
            </button>
          ))}
        </div>
      </div>
      <svg className="grafico-evolucion" style={{ fontSize: formato.texto }} viewBox={`0 0 ${ANCHO} ${ALTO}`} role="img" aria-label={`${opcion.nombre} de ${apellido} partido a partido. Media ${formatearNumero(media)}, máximo ${maximo}.`}>
        {marcas.map((valor) => (
          <g key={valor}>
            <line className={valor === 0 ? 'base' : 'guia'} x1={IZQUIERDA} x2={ANCHO - DERECHA} y1={y(valor)} y2={y(valor)} />
            <text className="eje-texto" x={IZQUIERDA - 8} y={y(valor) + 5} textAnchor="end">
              {valor}
            </text>
          </g>
        ))}
        {partidos.map((partido, indice) => {
          const valor = partido[estadistica]
          const x = IZQUIERDA + indice * anchoHueco
          const esMejor = partido === mejor
          return (
            <g key={partido.fecha}>
              <rect
                className={esMejor ? 'palo mejor' : partido.victoria ? 'palo' : 'palo derrota'}
                x={x + anchoHueco * 0.15}
                y={y(valor)}
                width={anchoHueco * 0.7}
                height={y(0) - y(valor)}
                style={{ transitionDelay: `${indice * 6}ms` }}
              />
              <rect
                className="zona-activa"
                x={x}
                y={ARRIBA}
                width={anchoHueco}
                height={ALTO - ARRIBA - ABAJO}
                data-tip={`${formatearFecha(partido.fecha)} · ${partido.local ? 'contra' : 'en casa de'} ${partido.rival}\n${valor} ${opcion.unidad} · ${partido.victoria ? 'victoria' : 'derrota'}`}
              />
            </g>
          )
        })}
        <line className="media" x1={IZQUIERDA} x2={ANCHO - DERECHA} y1={y(media)} y2={y(media)} />
        <text className="eje-texto" x={IZQUIERDA} y={ALTO - 8}>
          {formatearFecha(partidos[0].fecha)}
        </text>
        <text className="eje-texto" x={ANCHO - DERECHA} y={ALTO - 8} textAnchor="end">
          {formatearFecha(partidos[partidos.length - 1].fecha)}
        </text>
      </svg>
      {/* El gráfico se recorre con el ratón; con teclado o lector de pantalla, esta tabla tiene lo mismo. */}
      {/* El div hace falta: las tablas ignoran la altura de 1 px y alargaban la página. */}
      <div className="solo-lector">
        <table>
          <caption>
            {opcion.nombre} de {apellido} partido a partido
          </caption>
          <thead>
            <tr>
              <th scope="col">Fecha</th>
              <th scope="col">Rival</th>
              <th scope="col">{opcion.nombre}</th>
              <th scope="col">Resultado</th>
            </tr>
          </thead>
          <tbody>
            {partidos.map((partido) => (
              <tr key={partido.fecha}>
                <td>{formatearFecha(partido.fecha)}</td>
                <td>
                  {partido.local ? 'contra' : 'en casa de'} {partido.rival}
                </td>
                <td>{partido[estadistica]}</td>
                <td>{partido.victoria ? 'victoria' : 'derrota'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="leyenda leyenda-evolucion">
        <li>
          <svg width="14" height="18" aria-hidden="true"><rect width="14" height="18" style={{ fill: 'var(--a)' }} /></svg>
          Victoria
        </li>
        <li>
          <svg width="14" height="18" aria-hidden="true"><rect width="14" height="18" fill="url(#trama-derrota)" style={{ stroke: 'var(--a)' }} strokeWidth="1.5" /></svg>
          Derrota (en trama)
        </li>
        <li>
          <svg width="14" height="18" aria-hidden="true"><rect width="14" height="18" style={{ fill: 'var(--tinta)' }} /></svg>
          Su mejor partido
        </li>
      </ul>
    </section>
  )
}
