import { useCallback, useLayoutEffect, useRef } from 'react'
import type { Ficha } from '../datos/tipos'
import { ajustarNombres } from './ajustarNombres'
import './cartel-duelo.css'

/** Cabecera de la ficha: el mismo cartel que el duelo, pero con un solo campo de tinta. */
export function CartelJugador({ ficha, temporada }: { ficha: Ficha; temporada: string }) {
  const zona = useRef<HTMLDivElement>(null)

  const recomponer = useCallback(() => {
    if (zona.current !== null) ajustarNombres(zona.current)
  }, [])

  useLayoutEffect(() => {
    recomponer()
    document.fonts.ready.then(recomponer)
    window.addEventListener('resize', recomponer)
    return () => window.removeEventListener('resize', recomponer)
  }, [recomponer, ficha.slug])

  const trozos = ficha.apellido.toLocaleUpperCase('es').split('-')
  return (
    <div className="campos-zona cartel-solo" ref={zona} data-captura="cartel">
      <svg className="campos" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <g filter="url(#tinta)">
          <polygon className="plato plato-a" points="1,1 99,1 99,99 1,99" />
        </g>
      </svg>
      <span className="dorsal-fondo" aria-hidden="true">
        {ficha.dorsal}
      </span>
      <h1 className="rejilla rejilla-solo">
        <span className="lado lado-a">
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
      </h1>
      <span className="pegatina">
        {ficha.equipo} · <b>{temporada}</b>
      </span>
    </div>
  )
}
