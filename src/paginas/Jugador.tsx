import { useEffect, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router'
import type { Indice, Jugador as DatosJugador } from '../datos/tipos'
import { useIndice, useJugadores } from '../datos/useDatos'
import { formatearNumero } from '../calculos/formato'
import { puesto } from '../calculos/percentiles'
import { losDeMasMinutos } from '../calculos/plantilla'
import { Buscador } from '../componentes/Buscador'
import { CartelJugador } from '../componentes/CartelJugador'
import { Cargando, ErrorDatos, SinJugador } from '../componentes/Estados'
import { Evolucion } from '../componentes/Evolucion'
import { MapaConFiltros } from '../componentes/MapaConFiltros'
import { MarcaPartidos } from '../componentes/MarcaPartidos'
import { MedidasFicha } from '../componentes/MedidasFicha'
import './jugador.css'

export function Jugador() {
  const { slug = '' } = useParams()
  const indice = useIndice()
  const jugadores = useJugadores([slug])

  if (indice.tipo === 'error') return <ErrorDatos reintentar={indice.reintentar} />
  if (jugadores.tipo === 'error') return <ErrorDatos reintentar={jugadores.reintentar} />
  if (jugadores.tipo === 'no-encontrado') return <SinJugador slug={slug} />
  if (indice.tipo !== 'listo' || jugadores.tipo !== 'listo') return <Cargando texto="Imprimiendo la ficha…" />
  return <Ficha indice={indice.datos} jugador={jugadores.datos[0]} />
}

function Ficha({ indice, jugador }: { indice: Indice; jugador: DatosJugador }) {
  const navegar = useNavigate()
  const { ficha, medias } = jugador
  const todas = useMemo(() => losDeMasMinutos(indice.jugadores).map((j) => j.medias), [indice])
  const puestoEn = (valor: (m: typeof medias) => number) => puesto(valor(medias), todas.map(valor))

  useEffect(() => {
    document.title = `${ficha.nombre} · ISO`
  }, [ficha])

  const portada = [
    { valor: medias.pts, nombre: 'puntos', puesto: puestoEn((m) => m.pts) },
    { valor: medias.reb, nombre: 'rebotes', puesto: puestoEn((m) => m.reb) },
    { valor: medias.ast, nombre: 'asistencias', puesto: puestoEn((m) => m.ast) },
  ]

  return (
    <article className="ficha">
      <header className="cartel">
        <CartelJugador ficha={ficha} temporada={indice.temporada} />
        <p className="datos-basicos">
          <span>{ficha.equipo_nombre}</span>
          <span>{ficha.posicion}</span>
          <span>{formatearNumero(ficha.altura, 2)} m</span>
          <span>{ficha.edad} años</span>
          <span>{ficha.pais}</span>
          <span>{ficha.anadido ? <MarcaPartidos partidos={medias.pj} /> : `${medias.pj} partidos`}</span>
        </p>
      </header>

      <section className="portada" aria-labelledby="titulo-medias" data-captura="medias">
        <h2 className="solo-lector" id="titulo-medias">
          Medias por partido
        </h2>
        <ul className="cifras-portada">
          {portada.map((cifra) => (
            <li key={cifra.nombre}>
              <span className="cifra-enorme">{formatearNumero(cifra.valor)}</span>
              <span className="cifra-nombre">{cifra.nombre} por partido</span>
              <span className="cifra-puesto">
                {ficha.anadido ? 'Sería el n.º' : 'N.º'} {cifra.puesto} de {todas.length}
              </span>
            </li>
          ))}
        </ul>
        <MedidasFicha medias={medias} />
      </section>

      <div className="retar">
        <Buscador
          jugadores={indice.jugadores}
          etiqueta={`Retar a ${ficha.apellido}: elige un rival`}
          marcador="Nombre o equipo del rival"
          excluir={ficha.slug}
          alElegir={(rival) => navegar(`/comparar/${ficha.slug}/${rival.slug}`)}
        />
      </div>

      <Evolucion partidos={jugador.partidos} apellido={ficha.apellido} />
      <MapaConFiltros jugador={jugador} />
    </article>
  )
}
