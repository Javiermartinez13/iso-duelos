import { useEffect, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router'
import type { Indice, Medias } from '../datos/tipos'
import { useIndice } from '../datos/useDatos'
import { formatearNumero } from '../calculos/formato'
import { lider } from '../calculos/lideres'
import { Buscador } from '../componentes/Buscador'
import { DUELOS_DESTACADOS } from '../componentes/destacados'
import { Cargando, ErrorDatos } from '../componentes/Estados'
import './inicio.css'

export function Inicio() {
  const indice = useIndice()

  useEffect(() => {
    document.title = 'ISO · El uno contra uno de la NBA'
  }, [])

  if (indice.tipo === 'cargando') return <Cargando />
  if (indice.tipo !== 'listo') return <ErrorDatos reintentar={indice.tipo === 'error' ? indice.reintentar : () => location.reload()} />
  return <Pared indice={indice.datos} />
}

const GIROS = [-1.8, 1.2, -0.8, 1.6, -1.2, 0.9]

function Pared({ indice }: { indice: Indice }) {
  const navegar = useNavigate()
  const jugadores = indice.jugadores
  const porSlug = new Map(jugadores.map((jugador) => [jugador.slug, jugador]))
  // Solo los duelos cuyos dos jugadores están en los datos, ya resueltos.
  const destacados = DUELOS_DESTACADOS.flatMap((duelo) => {
    const a = porSlug.get(duelo.a)
    const b = porSlug.get(duelo.b)
    return a && b ? [{ ...duelo, jugadorA: a, jugadorB: b }] : []
  })
  const categorias = [
    { titulo: 'Más puntos', valor: (m: Medias) => m.pts },
    { titulo: 'Más rebotes', valor: (m: Medias) => m.reb },
    { titulo: 'Más asistencias', valor: (m: Medias) => m.ast },
    { titulo: 'Más tapones', valor: (m: Medias) => m.tap },
  ]
  const lideres = categorias.flatMap((categoria) => {
    const jugador = lider(jugadores, categoria.valor)
    return jugador ? [{ ...categoria, jugador }] : []
  })

  return (
    <div className="inicio">
      <section className="entrada" aria-labelledby="titulo-inicio">
        <h1 className="marca-gigante" id="titulo-inicio">
          <span className="solo-lector">ISO: el uno contra uno de la NBA</span>
          <span aria-hidden="true">ISO</span>
        </h1>
        <div className="definicion">
          <p className="voz">
            <b>iso</b> <i>(de aislamiento)</i>
          </p>
          <p>
            Jugada en la que el equipo despeja un lado de la pista para que dos jugadores se queden solos, uno contra
            uno.
          </p>
          <p className="que-es">
            Aquí puedes hacer lo mismo con los números: elige a dos de los {jugadores.length} jugadores con más
            minutos de la temporada {indice.temporada} y míralos cara a cara, con sus medias, sus mapas de tiros y una
            crónica que se escribe sola.
          </p>
        </div>
        <div className="buscador-portada">
          <Buscador
            jugadores={jugadores}
            etiqueta="Busca un jugador"
            marcador="Prueba con «Jokić» o con «BOS»"
            alElegir={(jugador) => navegar(`/jugador/${jugador.slug}`)}
          />
        </div>
      </section>

      <section className="pared" aria-labelledby="titulo-pared">
        <h2 className="titulo" id="titulo-pared">
          Carteles pegados
        </h2>
        <p className="nota">Duelos listos para abrir con un clic.</p>
        <ul className="carteles">
          {destacados.map((duelo, i) => {
            const a = duelo.jugadorA
            const b = duelo.jugadorB
            return (
              <li key={`${duelo.a}-${duelo.b}`} style={{ '--giro': `${GIROS[i % GIROS.length]}deg` } as CSSProperties}>
                <Link to={`/comparar/${duelo.a}/${duelo.b}`} className="cartelito">
                  <span className="cartelito-a">{a.apellido}</span>
                  <span className="cartelito-vs" aria-hidden="true">
                    vs
                  </span>
                  <span className="solo-lector"> contra </span>
                  <span className="cartelito-b">{b.apellido}</span>
                  <span className="cartelito-titular">{duelo.titular}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="lideres" aria-labelledby="titulo-lideres">
        <h2 className="titulo" id="titulo-lideres">
          Los que mandan
        </h2>
        <p className="nota">Líderes por partido entre los {jugadores.length} de la temporada {indice.temporada}.</p>
        <ol className="tira-lideres">
          {lideres.map((fila) => (
            <li key={fila.titulo}>
              <span className="lider-titulo">{fila.titulo}</span>
              <span className="lider-cifra">{formatearNumero(fila.valor(fila.jugador.medias))}</span>
              <Link to={`/jugador/${fila.jugador.slug}`} className="lider-nombre">
                {fila.jugador.nombre}
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
