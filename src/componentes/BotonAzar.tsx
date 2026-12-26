import { useNavigate } from 'react-router'
import type { JugadorResumen } from '../datos/tipos'
import { dueloAlAzar } from '../calculos/dueloAlAzar'

export function BotonAzar({ jugadores, texto = 'Duelo al azar' }: { jugadores: JugadorResumen[]; texto?: string }) {
  const navegar = useNavigate()

  function sortear() {
    const [a, b] = dueloAlAzar(jugadores)
    navegar(`/comparar/${a.slug}/${b.slug}`)
  }

  return (
    <button className="boton" type="button" onClick={sortear}>
      {texto}
    </button>
  )
}
