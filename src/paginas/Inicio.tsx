import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import type { Indice, Medias } from '../datos/tipos'
import { useIndice } from '../datos/useDatos'
import { formatearNumero } from '../calculos/formato'
import { lider } from '../calculos/lideres'
import { describirPlantilla, losDeMasMinutos } from '../calculos/plantilla'
import { BotonAzar } from '../componentes/BotonAzar'
import { Buscador } from '../componentes/Buscador'
import { ParedCarteles } from '../componentes/ParedCarteles'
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

function Pared({ indice }: { indice: Indice }) {
  const navegar = useNavigate()
  const jugadores = indice.jugadores
  const conMasMinutos = losDeMasMinutos(jugadores)
  const categorias = [
    { titulo: 'Más puntos', valor: (m: Medias) => m.pts },
    { titulo: 'Más rebotes', valor: (m: Medias) => m.reb },
    { titulo: 'Más asistencias', valor: (m: Medias) => m.ast },
    { titulo: 'Más tapones', valor: (m: Medias) => m.tap },
  ]
  const lideres = categorias.flatMap((categoria) => {
    const jugador = lider(conMasMinutos, categoria.valor)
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
            Aquí puedes hacer lo mismo con los números: elige a dos jugadores de la temporada {indice.temporada} y
            míralos cara a cara, con sus medias, sus mapas de tiros y una crónica que se escribe sola. Están{' '}
            {describirPlantilla(jugadores)}.
          </p>
        </div>
        <div className="buscador-portada">
          <Buscador
            jugadores={jugadores}
            etiqueta="Busca un jugador"
            marcador="Prueba con «Jokić» o con «BOS»"
            alElegir={(jugador) => navegar(`/jugador/${jugador.slug}`)}
          />
          <p className="o-azar">
            <span>¿No sabes por quién empezar?</span>
            <BotonAzar jugadores={jugadores} />
          </p>
        </div>
      </section>

      <section className="pared" aria-labelledby="titulo-pared">
        <h2 className="titulo" id="titulo-pared">
          Carteles pegados
        </h2>
        <p className="nota">Duelos listos para abrir con un clic.</p>
        <ParedCarteles jugadores={jugadores} />
      </section>

      <section className="lideres" aria-labelledby="titulo-lideres">
        <h2 className="titulo" id="titulo-lideres">
          Los que mandan
        </h2>
        <p className="nota">Líderes por partido entre los {conMasMinutos.length} jugadores con más minutos de la temporada {indice.temporada}.</p>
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
