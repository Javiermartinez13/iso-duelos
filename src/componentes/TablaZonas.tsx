import type { Tiro } from '../datos/tipos'
import { formatearNumero, formatearPorcentaje } from '../calculos/formato'
import { NOMBRE_ZONA, resumenPorZona } from '../calculos/zonas'

interface Props {
  nombre: string
  tiros: Tiro[]
  partidos: number
  /** Si se da, se destaca la zona donde este jugador tira más que el rival. */
  rival?: { tiros: Tiro[]; partidos: number }
}

/** Desglose de los tiros por zona: intentos por partido, anotados y acierto. */
export function TablaZonas({ nombre, tiros, partidos, rival }: Props) {
  const zonas = resumenPorZona(tiros, partidos)
  const zonasRival = rival ? resumenPorZona(rival.tiros, rival.partidos) : null
  return (
    <table className="zonas">
      <caption className="solo-lector">Tiros por zona de {nombre}</caption>
      <thead>
        <tr>
          <th scope="col">Zona</th>
          <th scope="col">Por partido</th>
          <th scope="col">Anotados</th>
          <th scope="col">Acierto</th>
        </tr>
      </thead>
      <tbody>
        {zonas.map((zona, indice) => {
          const tiraMas = zonasRival !== null && zona.porPartido > zonasRival[indice].porPartido
          return (
            <tr key={zona.zona}>
              <th scope="row">{NOMBRE_ZONA[zona.zona]}</th>
              <td className={tiraMas ? 'destaca' : ''}>{formatearNumero(zona.porPartido)}</td>
              <td>
                {zona.anotados} de {zona.intentos}
              </td>
              <td>{formatearPorcentaje(zona.pct)}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
