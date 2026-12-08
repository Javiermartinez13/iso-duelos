import type { Medias } from '../datos/tipos'
import { formatearNumero, formatearPorcentaje } from '../calculos/formato'
import { tiroReal } from '../calculos/tiroReal'

interface Dato {
  nombre: string
  valor: string
  detalle?: string
}

interface Grupo {
  titulo: string
  datos: Dato[]
}

function conSigno(valor: number) {
  if (valor > 0) return `+${formatearNumero(valor)}`
  return formatearNumero(valor)
}

function grupos(m: Medias): Grupo[] {
  return [
    {
      titulo: 'Juego',
      datos: [
        { nombre: 'Minutos', valor: formatearNumero(m.min) },
        { nombre: 'Pérdidas', valor: formatearNumero(m.per) },
        { nombre: 'Faltas', valor: formatearNumero(m.faltas) },
        { nombre: 'Más/menos', valor: conSigno(m.mas_menos) },
      ],
    },
    {
      titulo: 'Defensa y rebote',
      datos: [
        { nombre: 'Robos', valor: formatearNumero(m.rob) },
        { nombre: 'Tapones', valor: formatearNumero(m.tap) },
        { nombre: 'Reb. defensivos', valor: formatearNumero(m.reb_def) },
        { nombre: 'Reb. ofensivos', valor: formatearNumero(m.reb_of) },
      ],
    },
    {
      titulo: 'Tiro',
      datos: [
        { nombre: 'Tiro real', valor: formatearPorcentaje(tiroReal(m)) },
        { nombre: 'Tiros de campo', valor: formatearPorcentaje(m.tc_pct), detalle: `${formatearNumero(m.tc_int)} int.` },
        { nombre: 'Triples', valor: formatearPorcentaje(m.t3_pct), detalle: `${formatearNumero(m.t3_int)} int.` },
        { nombre: 'Tiros libres', valor: formatearPorcentaje(m.tl_pct), detalle: `${formatearNumero(m.tl_int)} int.` },
      ],
    },
  ]
}

/** Las medias secundarias de la ficha, en tres tablas de pesaje como las del cartel del duelo. */
export function MedidasFicha({ medias }: { medias: Medias }) {
  return (
    <div className="medidas-ficha">
      {grupos(medias).map((grupo) => (
        <section key={grupo.titulo} className="grupo-medidas">
          <h3 className="sello-medidas">{grupo.titulo}</h3>
          <dl>
            {grupo.datos.map((dato) => (
              <div key={dato.nombre}>
                <dt>{dato.nombre}</dt>
                <dd>
                  {dato.detalle && <small>{dato.detalle}</small>}
                  <span className="cifra">{dato.valor}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}
