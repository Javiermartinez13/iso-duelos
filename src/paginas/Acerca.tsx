import { useEffect } from 'react'
import { Link } from 'react-router'
import './acerca.css'

// El despliegue de GitHub Actions rellena esta variable con la dirección del repositorio.
const REPOSITORIO = import.meta.env.VITE_REPOSITORIO as string | undefined

const PASOS = [
  {
    nombre: 'Descarga',
    texto: 'Un script de Python pide a stats.nba.com los 150 jugadores con más minutos de la temporada regular 2025-26: ficha, medias, partido a partido y cada tiro con sus coordenadas.',
  },
  {
    nombre: 'Limpieza',
    texto: 'Traduce zonas y posiciones, pasa alturas a metros y comprueba que nada esté vacío ni sea absurdo: si un solo dato falla la validación, no se guarda nada.',
  },
  {
    nombre: 'JSON',
    texto: 'Los datos se guardan como ficheros JSON dentro del repositorio: un índice ligero y un fichero por jugador. La web no depende de que ninguna API esté viva.',
  },
  {
    nombre: 'Web',
    texto: 'React y TypeScript calculan percentiles, celdas de tiro y la crónica en el navegador. Los gráficos están dibujados a mano en SVG, sin librerías.',
  },
]

export function Acerca() {
  useEffect(() => {
    document.title = 'Acerca de · ISO'
  }, [])

  return (
    <article className="acerca">
      <header>
        <h1 className="titulo titulo-grande">Cómo se hizo</h1>
        <p className="entradilla">
          ISO es un proyecto personal: una web de estadísticas de la NBA pensada como un cartel de duelo. Elige a dos
          jugadores y compáralos cara a cara, o abre la ficha de uno para ver su temporada partido a partido y desde
          dónde tira.
        </p>
      </header>

      <section aria-labelledby="titulo-camino">
        <h2 className="subtitulo-acerca" id="titulo-camino">
          De la API al cartel
        </h2>
        <ol className="camino">
          {PASOS.map((paso) => (
            <li key={paso.nombre}>
              <span className="paso-nombre">{paso.nombre}</span>
              <p>{paso.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="acerca-columnas">
        <section aria-labelledby="titulo-datos">
          <h2 className="subtitulo-acerca" id="titulo-datos">
            Los datos
          </h2>
          <p>
            Vienen de stats.nba.com, la web oficial de estadísticas de la liga, a través de la librería libre de
            Python <code>nba_api</code>. Son medias por partido de la temporada regular 2025-26. El «tiro real»
            (TS%) mide la eficiencia contando triples y tiros libres: puntos ÷ (2 × (tiros de campo + 0,44 × tiros
            libres)).
          </p>
          <p>
            Los percentiles y los puestos comparan a cada jugador con los otros 149 de la web, no con toda la liga.
          </p>
        </section>
        <section aria-labelledby="titulo-tecnologia">
          <h2 className="subtitulo-acerca" id="titulo-tecnologia">
            La técnica
          </h2>
          <ul className="lista-tecnica">
            <li>Python 3 con pytest para la descarga y la validación.</li>
            <li>Vite, React 19 y TypeScript para la web; Vitest para la lógica de cálculo.</li>
            <li>Gráficos y pista dibujados en SVG; tinta de risografía con filtros SVG.</li>
            <li>Big Shoulders Display, Alfa Slab One y Familjen Grotesk, tipografías libres.</li>
            <li>Despliegue automático en GitHub Pages con GitHub Actions.</li>
          </ul>
          {REPOSITORIO ? (
            <a className="boton" href={REPOSITORIO}>
              Ver el código en GitHub
            </a>
          ) : (
            <p className="nota">El enlace al código aparece en la versión publicada.</p>
          )}
        </section>
      </div>

      <section className="aviso-legal" aria-labelledby="titulo-aviso">
        <h2 className="subtitulo-acerca" id="titulo-aviso">
          Aviso
        </h2>
        <p>
          ISO no tiene ninguna relación con la NBA ni con sus equipos. No usa logos ni fotos: cada jugador se
          representa con su nombre, su dorsal y una tinta. Los nombres de equipos y jugadores pertenecen a sus
          titulares.
        </p>
        <Link className="boton" to="/comparar/shai-gilgeous-alexander/nikola-jokic">
          Ver un duelo de ejemplo
        </Link>
      </section>
    </article>
  )
}
