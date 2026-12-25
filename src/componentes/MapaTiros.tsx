import { useMemo, type CSSProperties, type ReactNode } from 'react'
import type { Tiro } from '../datos/tipos'
import { agruparEnCeldas, type Celda } from '../calculos/celdas'
import { formatearNumero, formatearPorcentaje } from '../calculos/formato'
import { dentroDelDibujo, VIEWBOX } from './medidasPista'
import { LineasPista } from './Pista'
import './mapa-tiros.css'

export type Lado = 'a' | 'b'
export type Vista = 'celdas' | 'tiros'

const TAMANO_CELDA = 20 // 2 × 2 pies

interface Props {
  tiros: Tiro[]
  lado: Lado
  vista: Vista
  titulo: string
  descripcion: string
  /** Anotaciones que se dibujan por encima de los tiros. */
  children?: ReactNode
}

/**
 * Mapa de tiros de un jugador. El lado decide la tinta y la forma:
 * A en círculos naranjas, B en cuadrados verdes, para no depender del color.
 */
export function MapaTiros({ tiros, lado, vista, titulo, descripcion, children }: Props) {
  const visibles = useMemo(() => tiros.filter(([x, y]) => dentroDelDibujo(x, y)), [tiros])
  return (
    <svg className={`mapa-tiros lado-${lado}`} viewBox={VIEWBOX} role="img" aria-label={`${titulo}. ${descripcion}`}>
      <LineasPista />
      {vista === 'celdas' ? <Celdas tiros={visibles} lado={lado} /> : <TiroATiro tiros={visibles} lado={lado} />}
      {children}
    </svg>
  )
}

function Celdas({ tiros, lado }: { tiros: Tiro[]; lado: Lado }) {
  const celdas = useMemo(() => agruparEnCeldas(tiros, TAMANO_CELDA), [tiros])
  const tope = topeDeIntentos(celdas)
  return (
    <g className="marcas">
      {celdas.map((celda) => {
        const centroX = celda.x + TAMANO_CELDA / 2
        const centroY = celda.y + TAMANO_CELDA / 2
        const exterior = tamanoMarca(celda.intentos, tope)
        const interior = tamanoMarca(celda.anotados, tope)
        const acierto = (celda.anotados / celda.intentos) * 100
        const tip = `${formatearNumero(celda.anotados, 0)} de ${formatearNumero(celda.intentos, 0)} anotados\n${formatearPorcentaje(acierto)} de acierto en esta celda`
        return (
          <g key={`${celda.x},${celda.y}`} className="celda" data-tip={tip} style={{ '--d': distanciaAlAro(centroX, centroY) } as CSSProperties}>
            <Forma lado={lado} x={centroX} y={centroY} tamano={exterior} clase="intentos" />
            {interior > 0 && <Forma lado={lado} x={centroX} y={centroY} tamano={interior} clase="anotados" />}
          </g>
        )
      })}
    </g>
  )
}

function TiroATiro({ tiros, lado }: { tiros: Tiro[]; lado: Lado }) {
  return (
    <g className="marcas">
      {tiros.map(([x, y, anotado], indice) => (
        <Forma
          key={indice}
          lado={lado}
          x={x}
          y={y}
          tamano={anotado ? 7 : 6}
          clase={anotado ? 'tiro-anotado' : 'tiro-fallado'}
          distancia={distanciaAlAro(x, y)}
        />
      ))}
    </g>
  )
}

interface PropsForma {
  lado: Lado
  x: number
  y: number
  tamano: number
  clase: string
  distancia?: number
}

function Forma({ lado, x, y, tamano, clase, distancia }: PropsForma) {
  const estilo = distancia === undefined ? undefined : ({ '--d': distancia } as CSSProperties)
  if (lado === 'a') {
    return <circle className={clase} cx={x} cy={y} r={tamano / 2} style={estilo} />
  }
  return <rect className={clase} x={x - tamano / 2} y={y - tamano / 2} width={tamano} height={tamano} style={estilo} />
}

/** Una celda llega a su tamaño máximo con este número de intentos (percentil 90). */
function topeDeIntentos(celdas: Celda[]): number {
  if (celdas.length === 0) return 1
  const ordenados = celdas.map((c) => c.intentos).sort((a, b) => a - b)
  return Math.max(4, ordenados[Math.floor(ordenados.length * 0.9)])
}

/** El área de la marca crece con los intentos, por eso la raíz cuadrada. */
function tamanoMarca(cantidad: number, tope: number): number {
  if (cantidad === 0) return 0
  const proporcion = Math.min(1, cantidad / tope)
  return Math.max(5, TAMANO_CELDA * 0.94 * Math.sqrt(proporcion))
}

/** Distancia al aro en tramos de 3,5 pies: sirve para dibujar los tiros desde el aro hacia fuera. */
function distanciaAlAro(x: number, y: number): number {
  return Math.min(8, Math.floor(Math.hypot(x, y) / 35))
}
