import { useState } from 'react'
import type { Jugador } from '../datos/tipos'
import { filtrarTiros, type Resultado, type TipoDeTiro } from '../calculos/filtros'
import { formatearNumero, formatearPorcentaje } from '../calculos/formato'
import { NOMBRE_ZONA, resumenPorZona } from '../calculos/zonas'
import { MapaTiros, type Vista } from './MapaTiros'
import { MarcaAnotado, MarcaIntento } from './Marcas'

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
  const filtrados = filtrarTiros(jugador.tiros, tipo, resultado)
  const anotados = filtrados.filter((t) => t[2] === 1).length
  const zonas = resumenPorZona(jugador.tiros, jugador.medias.pj)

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
        <table className="zonas">
          <caption className="solo-lector">Tiros por zona de {jugador.ficha.nombre}</caption>
          <thead>
            <tr>
              <th scope="col">Zona</th>
              <th scope="col">Por partido</th>
              <th scope="col">Anotados</th>
              <th scope="col">Acierto</th>
            </tr>
          </thead>
          <tbody>
            {zonas.map((zona) => (
              <tr key={zona.zona}>
                <th scope="row">{NOMBRE_ZONA[zona.zona]}</th>
                <td>{formatearNumero(zona.porPartido)}</td>
                <td>
                  {zona.anotados} de {zona.intentos}
                </td>
                <td>{formatearPorcentaje(zona.pct)}</td>
              </tr>
            ))}
          </tbody>
        </table>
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
