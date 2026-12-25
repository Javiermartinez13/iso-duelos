import type { Tiro } from '../datos/tipos'

/**
 * El tiro que «Acerca de» sigue desde la API hasta la pista: un triple de
 * Gilgeous-Alexander a Denver el 9 de marzo de 2026, a 3 segundos del final
 * del último cuarto.
 */
export const JUGADOR_EJEMPLO = 'shai-gilgeous-alexander'

/** Los campos tal y como los devuelve stats.nba.com (ShotChartDetail). */
export const TIRO_EN_LA_API = [
  ['LOC_X', '163'],
  ['LOC_Y', '199'],
  ['SHOT_MADE_FLAG', '1'],
  ['SHOT_ZONE_BASIC', 'Above the Break 3'],
  ['ACTION_TYPE', 'Step Back Jump shot'],
] as const

/** El mismo tiro, tal y como queda guardado en el JSON del jugador. */
export const TIRO_GUARDADO: Tiro = [163, 199, 1, 'frontal', 'suspension']
