// Tipos que describen los JSON de public/datos (los genera scripts/descargar.py).

export type Zona = 'aro' | 'pintura' | 'media' | 'esquina' | 'frontal' | 'lejano' | 'otra'
export type Categoria = 'mate' | 'bandeja' | 'palmeo' | 'flotadora' | 'gancho' | 'suspension' | 'otro'

/** [x, y, anotado (1/0), zona, categoría]. x e y en décimas de pie con el aro en (0, 0). */
export type Tiro = [number, number, 0 | 1, Zona, Categoria]

export interface Ficha {
  id: number
  slug: string
  nombre: string
  nombre_pila: string
  apellido: string
  equipo: string
  equipo_nombre: string
  dorsal: string
  posicion: string
  altura: number
  edad: number
  pais: string
  /** No está entre los 150 con más minutos: se añadió con la regla de calculos/plantilla.ts. */
  anadido?: true
}

export interface Medias {
  pj: number
  min: number
  pts: number
  reb: number
  reb_of: number
  reb_def: number
  ast: number
  rob: number
  tap: number
  per: number
  faltas: number
  tc_ani: number
  tc_int: number
  tc_pct: number
  t3_ani: number
  t3_int: number
  t3_pct: number
  tl_ani: number
  tl_int: number
  tl_pct: number
  mas_menos: number
}

export interface Partido {
  fecha: string
  rival: string
  local: boolean
  victoria: boolean
  min: number
  pts: number
  reb: number
  ast: number
}

export interface JugadorResumen extends Ficha {
  medias: Medias
}

export interface Indice {
  temporada: string
  actualizado: string
  jugadores: JugadorResumen[]
}

export interface Jugador {
  ficha: Ficha
  medias: Medias
  partidos: Partido[]
  tiros: Tiro[]
}
