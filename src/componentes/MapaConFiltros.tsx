import { useMemo, useState } from 'react'
import type { Jugador } from '../datos/tipos'
import { filtrarTiros, type Resultado, type TipoDeTiro } from '../calculos/filtros'
import { formatearNumero, formatearPorcentaje } from '../calculos/formato'
import { MapaTiros, type Vista } from './MapaTiros'
import { MarcaAnotado, MarcaIntento } from './Marcas'
import { TablaZonas } from './TablaZonas'

const TIPOS: { clave: TipoDeTiro; nombre: string }[] = [
  { clave: 'todos', nombre: 'Todos' },
  { clave: 'cerca', nombre: 'Cerca del aro' },
  { clave: 'media', nombre: 'Media distancia' },
  { clave: 'triples', nombre: 'Triples' },
]

const RESULTADOS: { clave: Resultado; nombre: string }[] = [
  { clave: 'todos', nombre: 'Todos' },
  { clave: 'anotados', nombre: 'Anotados' },
  { clave: 'fallados', nombre: 'Fallados' },
]

/** Mapa de tiros de la ficha, con filtros por tipo de tiro y por acierto o fallo. */
export function MapaConFiltros({ jugador }: { jugador: Jugador }) {
  const [tipo, setTipo] = useState<TipoDeTiro>('todos')
  const [resultado, setResultado] = useState<Resultado>('todos')
  const [vista, setVista] = useState<Vista>('celdas')
  // Memorizado: el mapa solo se redibuja cuando cambian los filtros.
  const filtrados = useMemo(() => filtrarTiros(jugador.tiros, tipo, resultado), [jugador.tiros, tipo, resultado])
  const anotados = filtrados.filter((t) => t[2] === 1).length

  return (
    <section className="mapa-ficha" aria-labelledby="titulo-mapa" data-captura="mapas">
      <h2 className="titulo" id="titulo-mapa">
        Mapa de tiros
      </h2>
      <div className="mapa-ficha-rejilla">
        <div className="controles">
          <Grupo titulo="Tipo de tiro" opciones={TIPOS} valor={tipo} cambiar={setTipo} />
          <Grupo titulo="Resultado" opciones={RESULTADOS} valor={resultado} cambiar={setResultado} />
          <Grupo
            titulo="Dibujo"
            opciones={[
              { clave: 'celdas', nombre: 'Por celdas' },
              { clave: 'tiros', nombre: 'Tiro a tiro' },
            ]}
            valor={vista}
            cambiar={setVista}
          />
        </div>
        <div className="resumen-mapa">
          <p className="recuento" aria-live="polite">
            <strong>{formatearNumero(filtrados.length, 0)}</strong> tiros
            {filtrados.length > 0 && resultado === 'todos' && <> · {formatearPorcentaje((anotados / filtrados.length) * 100)} de acierto</>}
          </p>
          <ul className="leyenda">
            <li>
              <MarcaIntento lado="a" />
              {vista === 'celdas' ? 'Intentos (contorno)' : 'Fallado'}
            </li>
            <li>
              <MarcaAnotado lado="a" />
              {vista === 'celdas' ? 'Anotados (relleno)' : 'Anotado'}
            </li>
          </ul>
        </div>
        <figure className="pista pista-grande">
          {filtrados.length === 0 ? (
            <p className="sin-tiros">Ningún tiro cumple estos filtros.</p>
          ) : (
            <MapaTiros
              tiros={filtrados}
              lado="a"
              vista={vista}
              titulo={`Mapa de tiros de ${jugador.ficha.nombre}`}
              descripcion={`${filtrados.length} tiros mostrados, ${anotados} anotados.`}
            />
          )}
        </figure>
        <TablaZonas nombre={jugador.ficha.nombre} tiros={jugador.tiros} partidos={jugador.medias.pj} />
      </div>
    </section>
  )
}

interface PropsGrupo<T extends string> {
  titulo: string
  opciones: { clave: T; nombre: string }[]
  valor: T
  cambiar: (valor: T) => void
}

function Grupo<T extends string>({ titulo, opciones, valor, cambiar }: PropsGrupo<T>) {
  return (
    <fieldset className="grupo-filtro">
      <legend>{titulo}</legend>
      {opciones.map((opcion) => (
        <button key={opcion.clave} className="chapa" type="button" aria-pressed={opcion.clave === valor} onClick={() => cambiar(opcion.clave)}>
          {opcion.nombre}
        </button>
      ))}
    </fieldset>
  )
}
