import { comprobarIndice, comprobarJugador } from './comprobar'
import type { Indice, Jugador } from './tipos'

const RUTA_DATOS = `${import.meta.env.BASE_URL}datos/`

// Se guardan las promesas para no pedir dos veces el mismo fichero al navegar.
let indice: Promise<Indice> | null = null
const jugadores = new Map<string, Promise<Jugador>>()

/** El jugador pedido no está entre los datos (dirección mal escrita o que no entró en la selección). */
export class JugadorNoEncontrado extends Error {}

export function cargarIndice(): Promise<Indice> {
  if (indice === null) {
    // Si falta el índice no es que «no exista un jugador»: es un error que se puede reintentar.
    indice = pedirJson('indice.json')
      .then(comprobarIndice)
      .catch((error) => {
        indice = null
        throw error
      })
  }
  return indice
}

export function cargarJugador(slug: string): Promise<Jugador> {
  const guardado = jugadores.get(slug)
  if (guardado !== undefined) {
    return guardado
  }
  const promesa = pedirJson(`jugadores/${slug}.json`)
    .catch((error) => {
      if (error instanceof NoExiste) throw new JugadorNoEncontrado(slug)
      throw error
    })
    .then(comprobarJugador)
    .catch((error) => {
      jugadores.delete(slug) // permite reintentar
      throw error
    })
  jugadores.set(slug, promesa)
  return promesa
}

class NoExiste extends Error {}

async function pedirJson(ruta: string): Promise<unknown> {
  const respuesta = await fetch(RUTA_DATOS + ruta)
  if (respuesta.status === 404) {
    throw new NoExiste(ruta)
  }
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar ${ruta} (${respuesta.status})`)
  }
  return respuesta.json()
}
