import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { Ficha, Indice, Jugador } from '../datos/tipos'
import { useIndice, useJugadores } from '../datos/useDatos'
import { generarConclusiones } from '../calculos/conclusiones'
import { distinguirApellidos } from '../calculos/nombres'
import { perfilPercentiles } from '../calculos/percentiles'
import { describirPlantilla, losDeMasMinutos } from '../calculos/plantilla'
import { BarrasCaraACara } from '../componentes/BarrasCaraACara'
import { BotonAzar } from '../componentes/BotonAzar'
import { Buscador } from '../componentes/Buscador'
import { CartelDuelo } from '../componentes/CartelDuelo'
import { Cronica } from '../componentes/Cronica'
import { ParedCarteles } from '../componentes/ParedCarteles'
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
  const [a, b] = distinguirApellidos(jugadores.datos[0], jugadores.datos[1])
  return <CartelCompleto indice={indice} a={a} b={b} fichas={[jugadores.datos[0].ficha, jugadores.datos[1].ficha]} />
}

interface PropsCartel {
  indice: Indice
  a: Jugador
  b: Jugador
  /** Fichas originales para el cartel, que ya pone el nombre de pila aparte. */
  fichas: [Ficha, Ficha]
}

function CartelCompleto({ indice, a, b, fichas }: PropsCartel) {
  const todas = useMemo(() => losDeMasMinutos(indice.jugadores).map((j) => j.medias), [indice])
  const perfilA = useMemo(() => perfilPercentiles(a.medias, todas), [a, todas])
  const perfilB = useMemo(() => perfilPercentiles(b.medias, todas), [b, todas])
  const conclusiones = useMemo(
    () => generarConclusiones({ apellido: a.ficha.apellido, medias: a.medias, tiros: a.tiros }, { apellido: b.ficha.apellido, medias: b.medias, tiros: b.tiros }),
    [a, b],
  )

  useEffect(() => {
    document.title = 'Comparar · ISO'
  }, [])

  return (
    <article className="comparador">
      <header className="cartel">
        <CartelDuelo a={fichas[0]} b={fichas[1]} temporada={indice.temporada} />
        <Medidas a={a} b={b} />
        <BajoCartel indice={indice} a={a} b={b} />
      </header>
      <div className="cuerpo">
        <BarrasCaraACara a={a} b={b} />
        <Radar a={a} b={b} perfilA={perfilA} perfilB={perfilB} totalJugadores={todas.length} />
        <SeccionMapas a={a} b={b} />
        <Cronica conclusiones={conclusiones} />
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
        <BotonAzar jugadores={indice.jugadores} texto="Otro duelo al azar" />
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

/** /comparar sin jugadores: las dos esquinas del duelo y la pared de carteles. */
function ElegirDuelo({ indice }: { indice: Indice }) {
  const navegar = useNavigate()
  const [naranja, setNaranja] = useState<string | null>(null)
  const [verde, setVerde] = useState<string | null>(null)
  const nombre = (slug: string) => indice.jugadores.find((j) => j.slug === slug)?.nombre ?? slug

  useEffect(() => {
    document.title = 'Comparar · ISO'
  }, [])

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

  return (
    <section className="elegir-duelo" aria-labelledby="titulo-elegir">
      <h1 className="titulo titulo-grande" id="titulo-elegir">
        Elige a dos
      </h1>
      <p className="nota">
        De la temporada {indice.temporada} están {describirPlantilla(indice.jugadores)}.
      </p>
      <div className="cuadrilatero">
        <div className={naranja ? 'esquina esquina-a elegida' : 'esquina esquina-a'}>
          <Buscador
            jugadores={indice.jugadores}
            etiqueta={naranja ? `Esquina naranja: ${nombre(naranja)}` : 'Esquina naranja'}
            excluir={verde ?? undefined}
            enfocar
            alElegir={(jugador) => elegir('naranja', jugador.slug)}
          />
        </div>
        <span className="vs-pequeno" aria-hidden="true">
          VS
        </span>
        <div className={verde ? 'esquina esquina-b elegida' : 'esquina esquina-b'}>
          <Buscador
            jugadores={indice.jugadores}
            etiqueta={verde ? `Esquina verde: ${nombre(verde)}` : 'Esquina verde'}
            excluir={naranja ?? undefined}
            alElegir={(jugador) => elegir('verde', jugador.slug)}
          />
        </div>
      </div>
      <p className="o-azar">
        <span>¿No te decides?</span>
        <BotonAzar jugadores={indice.jugadores} />
      </p>
      <h2 className="titulo-pequeno">O abre un cartel ya impreso</h2>
      <ParedCarteles jugadores={indice.jugadores} />
    </section>
  )
}
