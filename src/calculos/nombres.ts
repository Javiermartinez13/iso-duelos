import type { Jugador } from '../datos/tipos'

/**
 * En un duelo entre dos jugadores con el mismo apellido (Amen y Ausar Thompson),
 * los textos usan el nombre completo para que se sepa de quién hablan.
 */
export function distinguirApellidos(a: Jugador, b: Jugador): [Jugador, Jugador] {
  if (a.ficha.apellido !== b.ficha.apellido) {
    return [a, b]
  }
  return [conNombreCompleto(a), conNombreCompleto(b)]
}

function conNombreCompleto(jugador: Jugador): Jugador {
  return { ...jugador, ficha: { ...jugador.ficha, apellido: jugador.ficha.nombre } }
}
