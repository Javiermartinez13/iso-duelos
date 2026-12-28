import type { Jugador } from '../datos/tipos'
import { EJES_RADAR, type PerfilPercentiles } from '../calculos/percentiles'
import { MarcaArea } from './Marcas'
import { useVisto } from './useVisto'

const RADIO = 285
const ANILLOS = [25, 50, 75, 100]

interface Props {
  a: Jugador
  b: Jugador
  perfilA: PerfilPercentiles
  perfilB: PerfilPercentiles
  totalJugadores: number
}

function angulo(indice: number): number {
  return ((-90 + (indice * 360) / EJES_RADAR.length) * Math.PI) / 180
}

function punto(valor: number, indice: number): [number, number] {
  const distancia = (RADIO * valor) / 100
  return [Math.cos(angulo(indice)) * distancia, Math.sin(angulo(indice)) * distancia]
}

function poligono(valores: number[]): string {
  return valores.map((valor, indice) => punto(valor, indice).map((c) => c.toFixed(1)).join(',')).join(' ')
}

/**
 * Radar de percentiles. A va en tinta maciza con línea continua y puntos
 * redondos; B en rayado con línea discontinua y puntos cuadrados.
 */
export function Radar({ a, b, perfilA, perfilB, totalJugadores }: Props) {
  const anadidos = [a, b].filter((jugador) => jugador.ficha.anadido).map((jugador) => jugador.ficha.apellido)
  const [referencia, visto] = useVisto<HTMLElement>()
  const valoresA = EJES_RADAR.map((eje) => perfilA[eje.clave])
  const valoresB = EJES_RADAR.map((eje) => perfilB[eje.clave])
  const resumen = EJES_RADAR.map((eje, i) => `${eje.nombre}: ${valoresA[i]} frente a ${valoresB[i]}`).join('; ')
  return (
    <section className={visto ? 'radar visto' : 'radar'} ref={referencia} aria-labelledby="titulo-radar" data-captura="radar">
      <h2 className="titulo" id="titulo-radar">
        Percentiles
      </h2>
      <p className="nota">
        Posición de cada uno entre los {totalJugadores} jugadores con más minutos; 100 es el mejor. Junto a cada
        eje, {a.ficha.apellido} / {b.ficha.apellido}.
        {anadidos.length > 0 && ` ${anadidos.join(' y ')} no ${anadidos.length === 1 ? 'está' : 'están'} entre ellos: se marca dónde ${anadidos.length === 1 ? 'quedaría' : 'quedarían'}.`}
      </p>
      <ul className="leyenda leyenda-radar">
        <li>
          <MarcaArea lado="a" />
          <span>
            <b>{a.ficha.apellido}</b>: tinta maciza, línea continua
          </span>
        </li>
        <li>
          <MarcaArea lado="b" />
          <span>
            <b>{b.ficha.apellido}</b>: rayado, línea discontinua
          </span>
        </li>
      </ul>
      <svg className="grafico-radar" viewBox="-260 -346 520 696" role="group" aria-label={`Radar de percentiles de ${a.ficha.nombre} y ${b.ficha.nombre}. ${resumen}.`}>
        {ANILLOS.map((anillo) => (
          <polygon key={anillo} className="anillo" points={poligono(EJES_RADAR.map(() => anillo))} />
        ))}
        {EJES_RADAR.map((eje, indice) => {
          const [x, y] = punto(100, indice)
          return <line key={eje.clave} className="eje" x1="0" y1="0" x2={x.toFixed(1)} y2={y.toFixed(1)} />
        })}
        <polygon className="perfil perfil-a" points={poligono(valoresA)} />
        <polygon className="perfil perfil-b" points={poligono(valoresB)} />
        {valoresA.map((valor, indice) => {
          const [x, y] = punto(valor, indice)
          return <circle key={`a${indice}`} className="perfil vertice-a" cx={x} cy={y} r="5.5" />
        })}
        {valoresB.map((valor, indice) => {
          const [x, y] = punto(valor, indice)
          return <rect key={`b${indice}`} className="perfil vertice-b" x={x - 5} y={y - 5} width="10" height="10" />
        })}
        {EJES_RADAR.map((eje, indice) => (
          <EtiquetaEje key={eje.clave} indice={indice} nombre={eje.nombre} valorA={valoresA[indice]} valorB={valoresB[indice]} apellidoA={a.ficha.apellido} apellidoB={b.ficha.apellido} />
        ))}
      </svg>
    </section>
  )
}

interface PropsEtiqueta {
  indice: number
  nombre: string
  valorA: number
  valorB: number
  apellidoA: string
  apellidoB: string
}

function EtiquetaEje({ indice, nombre, valorA, valorB, apellidoA, apellidoB }: PropsEtiqueta) {
  const coseno = Math.cos(angulo(indice))
  const seno = Math.sin(angulo(indice))
  const enElCentro = Math.abs(coseno) < 0.2
  // Las de los lados van en las esquinas libres, si no el radar queda pequeño.
  let ancla: 'middle' | 'start' | 'end' = 'middle'
  let x = 0
  if (!enElCentro) {
    ancla = coseno > 0 ? 'end' : 'start'
    x = Math.sign(coseno) * (RADIO * Math.abs(coseno) + 10)
  }
  const separacion = enElCentro ? 16 : 62
  const y = seno < 0 ? seno * RADIO - separacion - 24 : seno * RADIO + separacion + 16
  // Cuña invisible que hace de zona activa para el tooltip y el teclado.
  const inicio = angulo(indice - 0.5)
  const fin = angulo(indice + 0.5)
  const radio = RADIO + 24
  const cuna = `M0 0L${(Math.cos(inicio) * radio).toFixed(1)} ${(Math.sin(inicio) * radio).toFixed(1)}A${radio} ${radio} 0 0 1 ${(Math.cos(fin) * radio).toFixed(1)} ${(Math.sin(fin) * radio).toFixed(1)}Z`
  const tip = `${nombre}\n${apellidoA}: percentil ${valorA}\n${apellidoB}: percentil ${valorB}`
  return (
    <g>
      <text className="etiqueta-eje" textAnchor={ancla} x={x.toFixed(1)} y={y.toFixed(1)}>
        {nombre}
      </text>
      <text className="valor-eje" textAnchor={ancla} x={x.toFixed(1)} y={(y + 24).toFixed(1)}>
        {valorA} / {valorB}
      </text>
      <path className="cuna" d={cuna} tabIndex={0} role="img" data-tip={tip} aria-label={`${nombre}: ${apellidoA} percentil ${valorA}, ${apellidoB} percentil ${valorB}`} />
    </g>
  )
}
