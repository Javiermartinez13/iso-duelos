import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { LineasPista } from '../componentes/Pista'
import { VIEWBOX } from '../componentes/medidasPista'
import './no-encontrada.css'

/** 404: el balón se ha ido fuera de banda. */
export function NoEncontrada() {
  const { pathname } = useLocation()

  useEffect(() => {
    document.title = 'Fuera de banda · ISO'
  }, [])

  return (
    <section className="fuera" aria-labelledby="titulo-fuera">
      <div className="fuera-texto">
        <h1 className="fuera-titulo" id="titulo-fuera">
          Fuera de banda
        </h1>
        <p className="fuera-explicacion">
          La dirección <code>{pathname}</code> no existe en esta pista. El balón ha salido por la línea de banda y la
          posesión vuelve a tu equipo.
        </p>
        <div className="fuera-acciones">
          <Link className="boton" to="/">
            Sacar desde el inicio
          </Link>
          <Link className="boton" to="/comparar">
            Elegir un duelo
          </Link>
        </div>
      </div>
      <svg className="mapa-tiros fuera-pista lado-a" viewBox={VIEWBOX} role="img" aria-label="Media pista con un tiro marcado fuera de la línea de banda">
        <LineasPista />
        <g className="balon-fuera">
          <line x1="-120" y1="170" x2="-268" y2="262" className="trayectoria" />
          <path d="M-288 252l20 20M-268 252l-20 20" className="aspa" />
        </g>
      </svg>
    </section>
  )
}
