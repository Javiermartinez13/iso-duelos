import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { JUGADOR_EJEMPLO, TIRO_EN_LA_API, TIRO_GUARDADO } from '../calculos/tiroEjemplo'
import { useJugadores } from '../datos/useDatos'
import { MapaTiros } from './MapaTiros'
import './camino-del-tiro.css'

const [X, Y, ANOTADO, ZONA, CATEGORIA] = TIRO_GUARDADO

/** Un tiro real contado en los cuatro pasos que recorre: API, limpieza, JSON y pista. */
export function CaminoDelTiro() {
  return (
    <ol className="camino">
      <Paso nombre="Descarga" texto="Un script de Python pide a stats.nba.com la temporada de los 150 jugadores con más minutos. Cada tiro llega con 24 campos; estos son los cinco que interesan.">
        <dl className="campos-api">
          {TIRO_EN_LA_API.map(([campo, valor]) => (
            <div key={campo}>
              <dt>{campo}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
      </Paso>
      <Paso nombre="Limpieza" texto="El script traduce zonas y tipos de tiro y comprueba que nada esté vacío ni sea absurdo. Si un solo dato falla, no se guarda nada.">
        <dl className="campos-limpios">
          <div>
            <dt>Above the Break 3</dt>
            <dd>"{ZONA}"</dd>
          </div>
          <div>
            <dt>Step Back Jump shot</dt>
            <dd>"{CATEGORIA}"</dd>
          </div>
        </dl>
      </Paso>
      <Paso nombre="JSON" texto="El tiro se queda en cinco valores dentro del fichero del jugador, en el propio repositorio. La web funciona aunque la API se caiga.">
        <code className="linea-json">
          [<b>{X}</b>, <b>{Y}</b>, {ANOTADO}, "{ZONA}", "{CATEGORIA}"]
        </code>
      </Paso>
      <Paso nombre="Pista" texto="React lee el fichero y dibuja la pista en SVG, sin librerías de gráficos. Las dos coordenadas, en décimas de pie desde el aro, dicen dónde va el tiro.">
        <PistaConTiro />
        <Link className="boton" to={`/comparar/${JUGADOR_EJEMPLO}/nikola-jokic`}>
          Ver su duelo con Jokić
        </Link>
      </Paso>
    </ol>
  )
}

function Paso({ nombre, texto, children }: { nombre: string; texto: string; children: ReactNode }) {
  return (
    <li>
      <div className="paso-texto">
        <h3>{nombre}</h3>
        <p>{texto}</p>
      </div>
      <div className="paso-dato">{children}</div>
    </li>
  )
}

/** Si los tiros no llegan, la pista y el tiro de ejemplo se siguen viendo. */
function PistaConTiro() {
  const estado = useJugadores([JUGADOR_EJEMPLO])
  const tiros = estado.tipo === 'listo' ? estado.datos[0].tiros : []
  return (
    <MapaTiros
      tiros={tiros}
      lado="a"
      vista="tiros"
      titulo="Tiros de Shai Gilgeous-Alexander en la temporada"
      descripcion={`Destacado, el triple de ejemplo: ${X} décimas de pie a un lado del aro y ${Y} hacia el centro de la pista.`}
    >
      <g className="tiro-seguido">
        <path className="guia" d={`M0 0H${X}V${Y}`} />
        <circle className="punto" cx={X} cy={Y} r="9" />
        <circle className="diana" cx={X} cy={Y} r="17" />
        <text x={X / 2 + 12} y="-8" textAnchor="middle">
          {X}
        </text>
        <text x={X + 10} y={Y / 2 + 8}>
          {Y}
        </text>
      </g>
    </MapaTiros>
  )
}
