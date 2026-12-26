import { useState } from 'react'
import type { Jugador } from '../datos/tipos'
import { formatearPorcentaje } from '../calculos/formato'
import { MapaTiros, type Lado, type Vista } from './MapaTiros'
import { MarcaAnotado, MarcaIntento } from './Marcas'
import { TablaZonas } from './TablaZonas'

/** Los dos mapas de tiros lado a lado, con el desglose por zonas debajo de cada uno. */
export function SeccionMapas({ a, b }: { a: Jugador; b: Jugador }) {
  const [vista, setVista] = useState<Vista>('celdas')
  return (
    <section className="mapas" aria-labelledby="titulo-mapas" data-captura="mapas">
      <div className="mapas-cabecera">
        <div>
          <h2 className="titulo" id="titulo-mapas">
            Desde dónde tiran
          </h2>
          <p className="nota">
            {vista === 'celdas'
              ? 'Tiros de campo agrupados en celdas de 2 × 2 pies, con el aro arriba. El contorno crece con los intentos; el relleno, con los anotados.'
              : 'Cada marca es un tiro de campo de la temporada, con el aro arriba: relleno si entró, solo contorno si falló.'}
          </p>
        </div>
        <div className="selector-vista" role="group" aria-label="Cómo dibujar los tiros">
          <button className="boton" type="button" aria-pressed={vista === 'celdas'} onClick={() => setVista('celdas')}>
            Por celdas
          </button>
          <button className="boton" type="button" aria-pressed={vista === 'tiros'} onClick={() => setVista('tiros')}>
            Tiro a tiro
          </button>
        </div>
      </div>
      <ul className="leyenda">
        <li>
          <MarcaIntento lado="a" />
          <MarcaAnotado lado="a" />
          {a.ficha.apellido}: {vista === 'celdas' ? 'intentos y anotados' : 'fallado y anotado'}
        </li>
        <li>
          <MarcaIntento lado="b" />
          <MarcaAnotado lado="b" />
          {b.ficha.apellido}: {vista === 'celdas' ? 'intentos y anotados' : 'fallado y anotado'}
        </li>
      </ul>
      <div className="pistas">
        <PistaJugador jugador={a} rival={b} lado="a" vista={vista} />
        <PistaJugador jugador={b} rival={a} lado="b" vista={vista} />
      </div>
    </section>
  )
}

interface PropsPista {
  jugador: Jugador
  rival: Jugador
  lado: Lado
  vista: Vista
}

function PistaJugador({ jugador, rival, lado, vista }: PropsPista) {
  const anotados = jugador.tiros.filter((t) => t[2] === 1).length
  const total = jugador.tiros.length
  const acierto = total === 0 ? 0 : (anotados / total) * 100
  return (
    <figure className={`pista pista-${lado}`}>
      <figcaption>
        <b>{jugador.ficha.apellido}</b>
        <span>
          <strong>{anotados}</strong> anotados de {total} ({formatearPorcentaje(acierto)})
        </span>
      </figcaption>
      <MapaTiros
        tiros={jugador.tiros}
        lado={lado}
        vista={vista}
        titulo={`Mapa de tiros de ${jugador.ficha.nombre}`}
        descripcion={`${total} tiros de campo, ${anotados} anotados. El desglose por zonas está en la tabla siguiente.`}
      />
      <TablaZonas nombre={jugador.ficha.nombre} tiros={jugador.tiros} partidos={jugador.medias.pj} rival={{ tiros: rival.tiros, partidos: rival.medias.pj }} />
    </figure>
  )
}
