interface Buscable {
  nombre: string
  equipo: string
}

const MAXIMO_RESULTADOS = 8

/** Quita tildes y pasa a minúsculas: «Jokić» y «jokic» deben coincidir. */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

/**
 * Primero los jugadores cuyo nombre o apellido empieza por el texto,
 * después los que lo contienen en cualquier parte (o en el equipo).
 */
export function buscarJugadores<T extends Buscable>(texto: string, jugadores: T[]): T[] {
  const consulta = normalizar(texto)
  if (consulta === '') {
    return []
  }
  const empiezan: T[] = []
  const contienen: T[] = []
  for (const jugador of jugadores) {
    const nombre = normalizar(jugador.nombre)
    const palabras = nombre.split(/[\s-]+/)
    if (palabras.some((palabra) => palabra.startsWith(consulta)) || nombre.startsWith(consulta)) {
      empiezan.push(jugador)
    } else if (nombre.includes(consulta) || normalizar(jugador.equipo) === consulta) {
      contienen.push(jugador)
    }
  }
  return [...empiezan, ...contienen].slice(0, MAXIMO_RESULTADOS)
}
