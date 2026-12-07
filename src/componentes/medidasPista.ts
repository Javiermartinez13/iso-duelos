// Media pista NBA en décimas de pie con el aro en (0, 0) y la canasta arriba.
// Medidas reglamentarias: pista de 50 pies de ancho, aro a 5,25 pies del fondo,
// zona de 16 pies, tiro libre a 19 pies del fondo, triple a 23,75 pies (22 en las esquinas).
export const FONDO = -47.5
export const CORTE = 310 // la pista se corta a unos 36 pies del fondo: ahí acaban casi todos los tiros
export const VIEWBOX = `-258 -56 516 ${CORTE + 64}`

export function dentroDelDibujo(x: number, y: number): boolean {
  return y <= CORTE - 3 && Math.abs(x) <= 248
}
