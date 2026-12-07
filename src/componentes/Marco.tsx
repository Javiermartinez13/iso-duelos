import { NavLink, Outlet, useLocation } from 'react-router'
import { useEffect } from 'react'
import { BotonTema } from './BotonTema'
import { CambioDeCampo } from './CambioDeCampo'
import { DefinicionesSvg } from './DefinicionesSvg'
import { LimiteDeError } from './LimiteDeError'
import { useIndice } from '../datos/useDatos'
import { formatearFechaLarga } from '../calculos/formato'
import { Tooltip } from './Tooltip'
import './marco.css'

const ENLACES = [
  { a: '/', texto: 'Inicio' },
  { a: '/comparar', texto: 'Comparar' },
  { a: '/acerca', texto: 'Acerca de' },
]

export function Marco() {
  const { pathname } = useLocation()

  // Al cambiar de página se vuelve arriba, como en una web normal.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <DefinicionesSvg />
      <div className="envoltorio">
        <nav className="nav" aria-label="Principal">
          <NavLink className="marca" to="/" aria-label="ISO, inicio">
            ISO
          </NavLink>
          <ul>
            {ENLACES.map((enlace) => (
              <li key={enlace.a}>
                <NavLink to={enlace.a} end={enlace.a === '/'}>
                  {enlace.texto}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="acciones">
            <BotonTema />
          </div>
        </nav>
        <main id="contenido" tabIndex={-1}>
          {/* La clave reinicia la red de seguridad al cambiar de página. */}
          <LimiteDeError key={pathname}>
            <Outlet />
          </LimiteDeError>
        </main>
        <footer className="pie">
          <div className="imprenta">
            <span className="sello" aria-hidden="true">
              ISO
            </span>
            <p>
              Proyecto personal sin relación con la NBA ni con sus equipos. <TextoDatos /> Sin logos ni fotos:
              solo iniciales, dorsales y tinta.
            </p>
          </div>
        </footer>
      </div>
      <Tooltip />
      <CambioDeCampo />
    </>
  )
}

/** «Datos: stats.nba.com, temporada regular 2025-26, actualizados el 12 de abril de 2026.» */
function TextoDatos() {
  const indice = useIndice()
  if (indice.tipo !== 'listo') {
    return <>Datos: stats.nba.com.</>
  }
  return (
    <>
      Datos: stats.nba.com, temporada regular {indice.datos.temporada}, actualizados el{' '}
      {formatearFechaLarga(indice.datos.actualizado)}.
    </>
  )
}
