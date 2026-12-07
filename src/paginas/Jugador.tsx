import { useEffect, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router'
import type { Indice, Jugador as DatosJugador } from '../datos/tipos'
import { useIndice, useJugadores } from '../datos/useDatos'
import { formatearNumero, formatearPorcentaje } from '../calculos/formato'
import { puesto } from '../calculos/percentiles'
import { tiroReal } from '../calculos/tiroReal'
import { Buscador } from '../componentes/Buscador'
import { CartelJugador } from '../componentes/CartelJugador'
import { Cargando, ErrorDatos, SinJugador } from '../componentes/Estados'
import { Evolucion } from '../componentes/Evolucion'
import { MapaConFiltros } from '../componentes/MapaConFiltros'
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
  const todas = useMemo(() => indice.jugadores.map((j) => j.medias), [indice])
  const puestoEn = (valor: (m: typeof medias) => number) => puesto(valor(medias), todas.map(valor))

  useEffect(() => {
    document.title = `${ficha.nombre} · ISO`
  }, [ficha])

  const portada = [
    { valor: medias.pts, nombre: 'puntos', puesto: puestoEn((m) => m.pts) },
    { valor: medias.reb, nombre: 'rebotes', puesto: puestoEn((m) => m.reb) },
    { valor: medias.ast, nombre: 'asistencias', puesto: puestoEn((m) => m.ast) },
  ]
  const secundarias = [
    { nombre: 'Minutos', valor: formatearNumero(medias.min) },
    { nombre: 'Robos', valor: formatearNumero(medias.rob) },
    { nombre: 'Tapones', valor: formatearNumero(medias.tap) },
    { nombre: 'Pérdidas', valor: formatearNumero(medias.per) },
    { nombre: 'Tiro real', valor: formatearPorcentaje(tiroReal(medias)) },
    { nombre: 'Tiros de campo', valor: formatearPorcentaje(medias.tc_pct) },
    { nombre: 'Triples', valor: `${formatearPorcentaje(medias.t3_pct)}`, detalle: `${formatearNumero(medias.t3_int)} intentos` },
    { nombre: 'Tiros libres', valor: formatearPorcentaje(medias.tl_pct), detalle: `${formatearNumero(medias.tl_int)} intentos` },
    { nombre: 'Más/menos', valor: `${medias.mas_menos > 0 ? '+' : ''}${formatearNumero(medias.mas_menos)}` },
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
          <span>{medias.pj} partidos</span>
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
                N.º {cifra.puesto} de {indice.jugadores.length}
              </span>
            </li>
          ))}
        </ul>
        <dl className="secundarias">
          {secundarias.map((dato) => (
            <div key={dato.nombre}>
              <dt>{dato.nombre}</dt>
              <dd>
                {dato.valor}
                {dato.detalle && <small>{dato.detalle}</small>}
              </dd>
            </div>
          ))}
        </dl>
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
