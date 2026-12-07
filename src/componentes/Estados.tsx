import { Link } from 'react-router'
import { useIndice } from '../datos/useDatos'
import './estados.css'

/** Mientras cargan los datos: un cartel a medio imprimir, no una pantalla en blanco. */
export function Cargando({ texto = 'Entintando el cartel…' }: { texto?: string }) {
  return (
    <div className="estado estado-cargando" role="status" aria-live="polite">
      <div className="pruebas-imprenta" aria-hidden="true">
        <span className="prueba prueba-a" />
        <span className="prueba prueba-b" />
      </div>
      <p>{texto}</p>
    </div>
  )
}

export function ErrorDatos({ reintentar }: { reintentar: () => void }) {
  return (
    <div className="estado" role="alert">
      <p className="estado-titulo">La imprenta se ha atascado</p>
      <p>No se han podido cargar los datos. Comprueba la conexión y vuelve a intentarlo.</p>
      <button className="boton" type="button" onClick={reintentar}>
        Volver a intentarlo
      </button>
    </div>
  )
}

export function SinJugador({ slug }: { slug?: string }) {
  const indice = useIndice()
  const alcance =
    indice.tipo === 'listo'
      ? `Solo están los ${indice.datos.jugadores.length} jugadores con más minutos de la temporada ${indice.datos.temporada}.`
      : 'Solo están los jugadores con más minutos de la temporada.'
  return (
    <div className="estado" role="alert">
      <p className="estado-titulo">Ese jugador no está en el cartel</p>
      <p>
        {slug ? <>No hay datos de «{slug}». </> : null}
        {alcance}
      </p>
      <Link className="boton" to="/comparar">
        Elegir a otros dos
      </Link>
    </div>
  )
}
