import type { JugadorResumen } from '../datos/tipos'

const RIVALES_POSIBLES = 30

/** Sortea dos jugadores. El rival sale de los más parecidos en puntos, para que haya duelo. */
export function dueloAlAzar(jugadores: JugadorResumen[], azar: () => number = Math.random): [JugadorResumen, JugadorResumen] {
  const uno = elegir(jugadores, azar)
  const distancia = (otro: JugadorResumen) => Math.abs(otro.medias.pts - uno.medias.pts)
  const rivales = jugadores
    .filter((jugador) => jugador.slug !== uno.slug)
    .sort((x, y) => distancia(x) - distancia(y))
    .slice(0, RIVALES_POSIBLES)
  return [uno, elegir(rivales, azar)]
}

function elegir(jugadores: JugadorResumen[], azar: () => number): JugadorResumen {
  return jugadores[Math.floor(azar() * jugadores.length)]
}
