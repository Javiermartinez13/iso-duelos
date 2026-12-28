import { useId, useState, type KeyboardEvent } from 'react'
import type { JugadorResumen } from '../datos/tipos'
import { buscarJugadores } from '../calculos/buscar'
import { formatearNumero } from '../calculos/formato'
import './buscador.css'

interface Props {
  jugadores: JugadorResumen[]
  etiqueta: string
  marcador?: string
  alElegir: (jugador: JugadorResumen) => void
  /** Slug que no se ofrece (el rival ya elegido). */
  excluir?: string
  enfocar?: boolean
}

/** Campo de búsqueda con autocompletado (patrón «combobox» accesible). */
export function Buscador({ jugadores, etiqueta, marcador = 'Escribe un nombre o un equipo', alElegir, excluir, enfocar }: Props) {
  const id = useId()
  const [texto, setTexto] = useState('')
  const [activo, setActivo] = useState(0)
  const [abierto, setAbierto] = useState(false)
  const candidatos = jugadores.filter((j) => j.slug !== excluir)
  const resultados = buscarJugadores(texto, candidatos)
  const hayTexto = abierto && texto.trim() !== ''
  const mostrarLista = hayTexto && resultados.length > 0
  const sinResultados = hayTexto && resultados.length === 0

  function elegir(jugador: JugadorResumen) {
    setTexto('')
    setAbierto(false)
    alElegir(jugador)
  }

  function alPulsarTecla(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === 'ArrowDown') {
      evento.preventDefault()
      setAbierto(true)
      // Sin resultados no hay ninguna opción que activar.
      setActivo((actual) => Math.max(0, Math.min(actual + 1, resultados.length - 1)))
    } else if (evento.key === 'ArrowUp') {
      evento.preventDefault()
      setActivo((actual) => Math.max(actual - 1, 0))
    } else if (evento.key === 'Enter' && resultados[activo]) {
      evento.preventDefault()
      elegir(resultados[activo])
    } else if (evento.key === 'Escape') {
      setAbierto(false)
    }
  }

  return (
    <div className="buscador">
      <label htmlFor={`${id}-campo`}>{etiqueta}</label>
      <input
        id={`${id}-campo`}
        type="text"
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        autoFocus={enfocar}
        placeholder={marcador}
        value={texto}
        aria-expanded={mostrarLista}
        aria-controls={`${id}-lista`}
        aria-autocomplete="list"
        aria-activedescendant={mostrarLista && resultados[activo] ? `${id}-op-${activo}` : undefined}
        onChange={(evento) => {
          setTexto(evento.target.value)
          setActivo(0)
          setAbierto(true)
        }}
        onKeyDown={alPulsarTecla}
        onBlur={() => setAbierto(false)}
        onFocus={() => setAbierto(true)}
      />
      <ul id={`${id}-lista`} role="listbox" className="opciones" hidden={!mostrarLista}>
        {resultados.map((jugador, indice) => (
          <li
            key={jugador.slug}
            id={`${id}-op-${indice}`}
            role="option"
            aria-selected={indice === activo}
            className={indice === activo ? 'activa' : ''}
            // mousedown en vez de click: se adelanta al blur que cierra la lista.
            onMouseDown={(evento) => {
              evento.preventDefault()
              elegir(jugador)
            }}
            onMouseEnter={() => setActivo(indice)}
          >
            <span className="dorsal">{jugador.dorsal || '·'}</span>
            <span className="nombre">{jugador.nombre}</span>
            <span className="detalle">
              {jugador.equipo} · {formatearNumero(jugador.medias.pts)} pts
            </span>
          </li>
        ))}
      </ul>
      <p className="sin-resultados" role="status" hidden={!sinResultados}>
        {sinResultados
          ? `Ningún jugador coincide con «${texto}». Aquí solo están los ${jugadores.length} con más minutos de la temporada: quien se perdió muchos partidos no aparece.`
          : ''}
      </p>
    </div>
  )
}
