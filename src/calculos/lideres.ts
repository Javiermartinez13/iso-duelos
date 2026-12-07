import type { JugadorResumen, Medias } from '../datos/tipos'

/** El jugador con el valor más alto de una estadística (el primero si hay empate). */
export function lider(jugadores: JugadorResumen[], valor: (medias: Medias) => number): JugadorResumen {
  let mejor = jugadores[0]
  for (const jugador of jugadores) {
    if (valor(jugador.medias) > valor(mejor.medias)) {
      mejor = jugador
    }
  }
  return mejor
}
