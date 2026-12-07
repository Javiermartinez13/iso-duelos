import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { Indice, Jugador } from '../datos/tipos'
import { useIndice, useJugadores } from '../datos/useDatos'
import { generarConclusiones } from '../calculos/conclusiones'
import { perfilPercentiles } from '../calculos/percentiles'
import { BarrasCaraACara } from '../componentes/BarrasCaraACara'
import { Buscador } from '../componentes/Buscador'
import { CartelDuelo } from '../componentes/CartelDuelo'
import { Cronica } from '../componentes/Cronica'
import { DUELOS_DESTACADOS } from '../componentes/destacados'
import { Cargando, ErrorDatos, SinJugador } from '../componentes/Estados'
import { Medidas } from '../componentes/Medidas'
import { Radar } from '../componentes/Radar'
import { SeccionMapas } from '../componentes/SeccionMapas'
import { Tendencia } from '../componentes/Tendencia'
import './comparar.css'

export function Comparar() {
  const { slugA, slugB } = useParams()
  const indice = useIndice()

  if (indice.tipo === 'cargando') return <Cargando />
  if (indice.tipo === 'error') return <ErrorDatos reintentar={indice.reintentar} />
  if (indice.tipo === 'no-encontrado') return <ErrorDatos reintentar={() => location.reload()} />
  if (slugA === undefined || slugB === undefined) return <ElegirDuelo indice={indice.datos} />
  if (slugA === slugB) return <SinJugador slug={slugA} />
  return <Duelo indice={indice.datos} slugA={slugA} slugB={slugB} />
}

function Duelo({ indice, slugA, slugB }: { indice: Indice; slugA: string; slugB: string }) {
  const jugadores = useJugadores([slugA, slugB])
  if (jugadores.tipo === 'cargando') return <Cargando />
  if (jugadores.tipo === 'error') return <ErrorDatos reintentar={jugadores.reintentar} />
  if (jugadores.tipo === 'no-encontrado') return <SinJugador />
  const [a, b] = jugadores.datos
  return <CartelCompleto indice={indice} a={a} b={b} />
}

function CartelCompleto({ indice, a, b }: { indice: Indice; a: Jugador; b: Jugador }) {
  const todas = useMemo(() => indice.jugadores.map((j) => j.medias), [indice])
  const perfilA = useMemo(() => perfilPercentiles(a.medias, todas), [a, todas])
  const perfilB = useMemo(() => perfilPercentiles(b.medias, todas), [b, todas])
  const frases = useMemo(
    () => generarConclusiones({ apellido: a.ficha.apellido, medias: a.medias, tiros: a.tiros }, { apellido: b.ficha.apellido, medias: b.medias, tiros: b.tiros }),
    [a, b],
  )

  useEffect(() => {
    document.title = `${a.ficha.apellido} contra ${b.ficha.apellido} · ISO`
  }, [a, b])

  return (
    <article className="comparador">
      <header className="cartel">
        <CartelDuelo a={a.ficha} b={b.ficha} temporada={indice.temporada} />
        <Medidas a={a} b={b} />
        <BajoCartel indice={indice} a={a} b={b} />
      </header>
      <div className="cuerpo">
        <BarrasCaraACara a={a} b={b} />
        <Radar a={a} b={b} perfilA={perfilA} perfilB={perfilB} totalJugadores={indice.jugadores.length} />
        <SeccionMapas a={a} b={b} />
        <Cronica frases={frases} />
        <Tendencia a={a} b={b} />
      </div>
    </article>
  )
}

function BajoCartel({ indice, a, b }: { indice: Indice; a: Jugador; b: Jugador }) {
  const navegar = useNavigate()
  const [copiado, setCopiado] = useState(false)
  const [cambiando, setCambiando] = useState(false)

  async function copiarEnlace() {
    try {
      await navigator.clipboard.writeText(location.href)
    } catch {
      // Sin permiso de portapapeles: se selecciona la dirección para copiarla a mano.
      window.prompt('Copia el enlace del duelo:', location.href)
    }
    setCopiado(true)
  }

  // El aviso de «Enlace copiado» se quita solo; si se sale de la página antes, se cancela.
  useEffect(() => {
    if (!copiado) return
    const espera = window.setTimeout(() => setCopiado(false), 2200)
    return () => window.clearTimeout(espera)
  }, [copiado])

  return (
    <>
      <div className="bajo-cartel">
        <span className="temporada">
          Medias por partido de la temporada regular {indice.temporada}. Fichas completas:{' '}
          <Link to={`/jugador/${a.ficha.slug}`}>{a.ficha.apellido}</Link> y{' '}
          <Link to={`/jugador/${b.ficha.slug}`}>{b.ficha.apellido}</Link>.
        </span>
        <button className="boton" type="button" aria-expanded={cambiando} onClick={() => setCambiando(!cambiando)}>
          Cambiar jugadores
        </button>
        <button className="boton" type="button" onClick={copiarEnlace}>
          {copiado ? 'Enlace copiado' : 'Copiar enlace del duelo'}
        </button>
        <span className="solo-lector" aria-live="polite">
          {copiado ? 'Enlace del duelo copiado' : ''}
        </span>
      </div>
      {cambiando && (
        <div className="cambiar-duelo">
          <Buscador
            jugadores={indice.jugadores}
            etiqueta={`En lugar de ${a.ficha.apellido}`}
            excluir={b.ficha.slug}
            enfocar
            alElegir={(nuevo) => {
              setCambiando(false)
              navegar(`/comparar/${nuevo.slug}/${b.ficha.slug}`)
            }}
          />
          <Buscador
            jugadores={indice.jugadores}
            etiqueta={`En lugar de ${b.ficha.apellido}`}
            excluir={a.ficha.slug}
            alElegir={(nuevo) => {
              setCambiando(false)
              navegar(`/comparar/${a.ficha.slug}/${nuevo.slug}`)
            }}
          />
        </div>
      )}
    </>
  )
}

/** /comparar sin jugadores: dos buscadores y los duelos destacados. */
function ElegirDuelo({ indice }: { indice: Indice }) {
  const navegar = useNavigate()
  const [naranja, setNaranja] = useState<string | null>(null)
  const [verde, setVerde] = useState<string | null>(null)

  function elegir(lado: 'naranja' | 'verde', slug: string) {
    const nuevoNaranja = lado === 'naranja' ? slug : naranja
    const nuevoVerde = lado === 'verde' ? slug : verde
    if (nuevoNaranja !== null && nuevoVerde !== null) {
      navegar(`/comparar/${nuevoNaranja}/${nuevoVerde}`)
      return
    }
    setNaranja(nuevoNaranja)
    setVerde(nuevoVerde)
  }
  const nombre = (slug: string) => indice.jugadores.find((j) => j.slug === slug)?.nombre ?? slug
  const destacados = DUELOS_DESTACADOS.filter((d) => indice.jugadores.some((j) => j.slug === d.a) && indice.jugadores.some((j) => j.slug === d.b))

  useEffect(() => {
    document.title = 'Comparar · ISO'
  }, [])

  return (
    <section className="elegir-duelo" aria-labelledby="titulo-elegir">
      <h1 className="titulo titulo-grande" id="titulo-elegir">
        Elige a dos
      </h1>
      <p className="nota">Cualquiera de los {indice.jugadores.length} jugadores con más minutos de la temporada {indice.temporada}.</p>
      <div className="dos-buscadores">
        <Buscador
          jugadores={indice.jugadores}
          etiqueta={naranja ? `Esquina naranja: ${nombre(naranja)}` : 'Esquina naranja'}
          excluir={verde ?? undefined}
          enfocar
          alElegir={(jugador) => elegir('naranja', jugador.slug)}
        />
        <span className="vs-pequeno" aria-hidden="true">
          VS
        </span>
        <Buscador
          jugadores={indice.jugadores}
          etiqueta={verde ? `Esquina verde: ${nombre(verde)}` : 'Esquina verde'}
          excluir={naranja ?? undefined}
          alElegir={(jugador) => elegir('verde', jugador.slug)}
        />
      </div>
      {destacados.length > 0 && (
        <>
          <h2 className="subtitulo">O abre un cartel ya impreso</h2>
          <ul className="carteles-destacados">
            {destacados.map((duelo) => (
              <li key={`${duelo.a}-${duelo.b}`}>
                <Link to={`/comparar/${duelo.a}/${duelo.b}`}>
                  <span className="titular">{duelo.titular}</span>
                  <span className="nombres">
                    {nombre(duelo.a)} <i>vs</i> {nombre(duelo.b)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
