import { PARTIDOS_DE_TEMPORADA } from '../calculos/plantilla'
import './marca-partidos.css'

/** Aviso para los jugadores añadidos: sus medias salen de menos partidos que las de los demás. */
export function MarcaPartidos({ partidos }: { partidos: number }) {
  return (
    <span className="marca-partidos">
      {partidos} de {PARTIDOS_DE_TEMPORADA} partidos
    </span>
  )
}
