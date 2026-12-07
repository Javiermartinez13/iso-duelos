import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { Ficha } from '../datos/tipos'
import './cartel-duelo.css'

interface Props {
  a: Ficha
  b: Ficha
  temporada: string
}

type Punto = [number, number]

interface Campos {
  ancho: number
  alto: number
  campoA: Punto[]
  campoB: Punto[]
  movil: boolean
}

const ANCHO_MOVIL = 700

/**
 * Cabecera del comparador: un cartel de duelo. Los nombres se ajustan al ancho
 * de su columna (como tipos de madera) y los dos campos de tinta se cortan en
 * diagonal justo por donde pasa el VS.
 */
export function CartelDuelo({ a, b, temporada }: Props) {
  const zona = useRef<HTMLDivElement>(null)
  const vs = useRef<HTMLSpanElement>(null)
  const [campos, setCampos] = useState<Campos | null>(null)

  const recomponer = useCallback(() => {
    if (zona.current === null || vs.current === null) return
    ajustarNombres(zona.current)
    setCampos(calcularCampos(zona.current, vs.current))
  }, [])

  useLayoutEffect(() => {
    recomponer()
    document.fonts.ready.then(recomponer)
    let espera: number | undefined
    function alCambiarTamano() {
      window.clearTimeout(espera)
      espera = window.setTimeout(recomponer, 100)
    }
    window.addEventListener('resize', alCambiarTamano)
    return () => window.removeEventListener('resize', alCambiarTamano)
  }, [recomponer, a.slug, b.slug])

  return (
    <div className="campos-zona" ref={zona} data-captura="duelo">
      {campos && <CamposDeTinta campos={campos} a={a} b={b} />}
      <span className="registro registro-1" aria-hidden="true">
        <MarcaRegistro />
      </span>
      <span className="registro registro-2" aria-hidden="true">
        <MarcaRegistro />
      </span>
      <h1 className="rejilla">
        <Nombre ficha={a} lado="a" />
        <span className="vs" ref={vs}>
          <span className="solo-lector"> contra </span>
          <span aria-hidden="true">VS</span>
        </span>
        <Nombre ficha={b} lado="b" />
      </h1>
      <span className="pegatina">
        Temporada regular <b>{temporada}</b>
      </span>
    </div>
  )
}

function Nombre({ ficha, lado }: { ficha: Ficha; lado: 'a' | 'b' }) {
  // «Gilgeous-Alexander» se parte en dos líneas por el guion, como en un cartel.
  const trozos = ficha.apellido.toLocaleUpperCase('es').split('-')
  return (
    <span className={`lado lado-${lado}`}>
      <span className="linea pila">
        {ficha.nombre_pila.toLocaleUpperCase('es')}
        {ficha.dorsal && <span className="dorsal-chico" aria-hidden="true">#{ficha.dorsal}</span>}
      </span>
      {trozos.map((trozo, indice) => (
        <span key={indice} className="linea ajustada">
          {trozo}
          {indice < trozos.length - 1 ? '-' : ''}
        </span>
      ))}
    </span>
  )
}

function CamposDeTinta({ campos, a, b }: { campos: Campos; a: Ficha; b: Ficha }) {
  const { ancho, alto, campoA, campoB, movil } = campos
  const puntos = (campo: Punto[]) => campo.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const tamanoDorsal = Math.max(140, alto * 0.42)
  return (
    <svg className="campos" viewBox={`0 0 ${ancho} ${alto}`} aria-hidden="true" focusable="false">
      <g filter="url(#tinta)">
        <polygon className="plato plato-a" points={puntos(campoA)} />
        <polygon className="plato plato-b" points={puntos(campoB)} />
      </g>
      {!movil && (
        <>
          <clipPath id="recorte-a">
            <polygon points={puntos(campoA)} />
          </clipPath>
          <clipPath id="recorte-b">
            <polygon points={puntos(campoB)} />
          </clipPath>
          <text className="dorsal-gigante" clipPath="url(#recorte-a)" x={28} y={alto - 16} fontSize={tamanoDorsal}>
            {a.dorsal}
          </text>
          <text className="dorsal-gigante" clipPath="url(#recorte-b)" textAnchor="end" x={ancho - 28} y={16 + tamanoDorsal * 0.74} fontSize={tamanoDorsal}>
            {b.dorsal}
          </text>
        </>
      )}
    </svg>
  )
}

function MarcaRegistro() {
  return (
    <svg viewBox="0 0 26 26">
      <circle cx="13" cy="13" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M13 0v26M0 13h26" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

/** Escala cada línea del apellido para que llene el ancho de su columna. */
function ajustarNombres(zona: HTMLElement) {
  const tope = window.innerWidth <= 760 ? 150 : 250
  for (const lado of zona.querySelectorAll<HTMLElement>('.lado')) {
    const ancho = lado.clientWidth
    for (const linea of lado.querySelectorAll<HTMLElement>('.linea.ajustada')) {
      linea.style.fontSize = '100px'
      linea.style.display = 'inline-block'
      const medida = linea.getBoundingClientRect().width
      linea.style.fontSize = `${Math.min(tope, Math.floor(((100 * ancho) / medida) * 0.995))}px`
      linea.style.display = 'block'
    }
  }
}

/** Dos campos de tinta que se pisan en una franja diagonal centrada en el VS. */
function calcularCampos(zona: HTMLElement, vs: HTMLElement): Campos {
  const ancho = zona.clientWidth
  const alto = zona.clientHeight
  const cajaZona = zona.getBoundingClientRect()
  const cajaVs = vs.getBoundingClientRect()
  const centroX = cajaVs.left + cajaVs.width / 2 - cajaZona.left
  const centroY = cajaVs.top + cajaVs.height / 2 - cajaZona.top
  const movil = ancho < ANCHO_MOVIL
  const m = movil ? 4 : 10

  if (movil) {
    const media = 46
    const inclinacion = 24
    return {
      ancho,
      alto,
      movil,
      campoA: [[m, m], [ancho - m, m], [ancho - m, centroY + media - inclinacion], [m, centroY + media + inclinacion]],
      campoB: [[m, centroY - media + inclinacion], [ancho - m, centroY - media - inclinacion], [ancho - m, alto - m], [m, alto - m]],
    }
  }
  const media = ancho * 0.062
  const inclinacion = ancho * 0.045
  return {
    ancho,
    alto,
    movil,
    campoA: [[m, m], [centroX + media + inclinacion, m], [centroX + media - inclinacion, alto - m], [m, alto - m]],
    campoB: [[centroX - media + inclinacion, m], [ancho - m, m], [ancho - m, alto - m], [centroX - media - inclinacion, alto - m]],
  }
}
