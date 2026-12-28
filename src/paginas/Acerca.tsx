import { useEffect } from 'react'
import { MINIMO_PARTIDOS, MINIMO_PUNTOS } from '../calculos/plantilla'
import { CaminoDelTiro } from '../componentes/CaminoDelTiro'
import './acerca.css'

// El despliegue de GitHub Actions rellena esta variable con la dirección del repositorio.
const REPOSITORIO = import.meta.env.VITE_REPOSITORIO as string | undefined

export function Acerca() {
  useEffect(() => {
    document.title = 'Acerca de · ISO'
  }, [])

  return (
    <article className="acerca">
      <header className="acerca-cabecera">
        <h1 className="titulo titulo-acerca">Cómo se hizo</h1>
        <div>
          <p className="entradilla">
            ISO es un proyecto personal: una web de estadísticas de la NBA pensada como un cartel de duelo. Elige a dos
            jugadores y compáralos cara a cara, o abre la ficha de uno para ver su temporada partido a partido y desde
            dónde tira.
          </p>
          {REPOSITORIO ? (
            <a className="boton" href={REPOSITORIO}>
              Ver el código en GitHub
            </a>
          ) : (
            <p className="nota">El enlace al código aparece en la versión publicada.</p>
          )}
        </div>
        <section className="aviso-legal" aria-labelledby="titulo-aviso">
          <h2 id="titulo-aviso">Sin relación con la NBA</h2>
          <p>
            Ni con la liga ni con sus equipos. Aquí no hay logos ni fotos: cada jugador es su nombre, su dorsal y una
            tinta. Los nombres pertenecen a sus titulares.
          </p>
        </section>
      </header>

      <section aria-labelledby="titulo-camino">
        <h2 className="subtitulo-acerca" id="titulo-camino">
          Sigue este tiro
        </h2>
        <p className="camino-intro">
          Shai Gilgeous-Alexander contra Denver, 9 de marzo de 2026. Quedan 3 segundos del último cuarto, da un paso
          atrás y mete el triple. Esto es lo que pasa hasta que lo ves en pantalla.
        </p>
        <CaminoDelTiro />
      </section>

      <div className="acerca-columnas">
        <section aria-labelledby="titulo-datos">
          <h2 className="subtitulo-acerca" id="titulo-datos">
            Los datos
          </h2>
          <p>
            Vienen de stats.nba.com, la web oficial de estadísticas de la liga, a través de la librería libre de
            Python <code>nba_api</code>. Son medias por partido de la temporada regular 2025-26.
          </p>
          <p>
            Están los 150 jugadores con más minutos y 8 que jugaron menos, como Curry o Antetokounmpo: los que llegaron
            a {MINIMO_PARTIDOS} partidos y {MINIMO_PUNTOS} puntos de media. Llevan una marca con sus partidos.
          </p>
          <p>
            Los percentiles, los puestos y los líderes se calculan solo entre esos 150, no con toda la liga. De los 8
            añadidos se dice dónde quedarían.
          </p>
        </section>
        <section aria-labelledby="titulo-tiro-real">
          <h2 className="subtitulo-acerca" id="titulo-tiro-real">
            El tiro real
          </h2>
          <p>
            Mide la eficiencia (TS%) contando también triples y tiros libres: puntos entre el doble de los
            intentos, donde cada tiro libre cuenta como 0,44. La cuenta de Gilgeous-Alexander:
          </p>
          <TiroReal />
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
        </section>
      </div>
    </article>
  )
}

function TiroReal() {
  return (
    <div className="formula" role="img" aria-label="31,1 entre 2 por (19,4 más 0,44 por 9,0) es igual a 66,6 %">
      <span className="fraccion">
        <span>31,1</span>
        <span>2 × (19,4 + 0,44 × 9,0)</span>
      </span>
      <span className="resultado">66,6 %</span>
    </div>
  )
}
