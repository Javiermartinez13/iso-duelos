import type { CSSProperties } from 'react'
import type { Jugador } from '../datos/tipos'
import { filasCaraACara, type FilaCaraACara } from '../calculos/caraACara'
import { formatearNumero, formatearPorcentaje } from '../calculos/formato'
import { MarcaBarra } from './Marcas'
import { useVisto } from './useVisto'

/**
 * La tabla «tale of the tape»: barras que salen del eje central hacia cada
 * jugador. Quien gana la fila lleva cifra grande y barra maciza; quien pierde,
 * cifra fina y barra en trama (no depende solo del color).
 */
export function BarrasCaraACara({ a, b }: { a: Jugador; b: Jugador }) {
  const [referencia, visto] = useVisto<HTMLElement>()
  const filas = filasCaraACara(a.medias, b.medias)
  return (
    <section className={visto ? 'tape visto' : 'tape'} ref={referencia} aria-labelledby="titulo-cara" data-captura="barras">
      <h2 className="titulo" id="titulo-cara">
        Cara a cara
      </h2>
      <p className="nota">
        Medias por partido. Cada fila tiene su escala desde cero; los porcentajes, sobre 100. Quien gana la fila
        lleva la cifra grande y la barra maciza.
      </p>
      <ul className="leyenda">
        <li>
          <MarcaBarra lado="a" />
          {a.ficha.nombre}, a la izquierda
        </li>
        <li>
          <MarcaBarra lado="b" />
          {b.ficha.nombre}, a la derecha
        </li>
      </ul>
      <ul className="filas">
        {filas.map((fila, indice) => (
          <FilaBarras key={fila.clave} fila={fila} indice={indice} nombreA={a.ficha.apellido} nombreB={b.ficha.apellido} />
        ))}
      </ul>
    </section>
  )
}

interface PropsFila {
  fila: FilaCaraACara
  indice: number
  nombreA: string
  nombreB: string
}

function FilaBarras({ fila, indice, nombreA, nombreB }: PropsFila) {
  const formatear = (valor: number) => (fila.esPorcentaje ? formatearPorcentaje(valor) : formatearNumero(valor))
  const proporcion = (valor: number) => (fila.maximo === 0 ? 0 : valor / fila.maximo)
  const resultado = textoResultado(fila, nombreA, nombreB)
  const tip = `${fila.nombre} (${fila.detalle})\n${nombreA}: ${formatear(fila.a)}\n${nombreB}: ${formatear(fila.b)}\n${resultado}`
  const ganaA = fila.ganador !== 'b'
  const ganaB = fila.ganador !== 'a'
  return (
    <li
      className="fila"
      tabIndex={0}
      data-tip={tip}
      aria-label={`${fila.nombre}: ${nombreA} ${formatear(fila.a)}, ${nombreB} ${formatear(fila.b)}. ${resultado}.`}
      style={{ '--k': indice } as CSSProperties}
    >
      <span className={ganaA ? 'valor valor-a gana' : 'valor valor-a'}>{formatear(fila.a)}</span>
      <span className="barra barra-a" aria-hidden="true">
        <i className={ganaA ? '' : 'trama'} style={{ '--f': proporcion(fila.a) } as CSSProperties} />
      </span>
      <span className="etiqueta">
        {fila.nombre}
        <small>{fila.ganador === 'empate' ? 'Empate' : fila.detalle}</small>
      </span>
      <span className="barra barra-b" aria-hidden="true">
        <i className={ganaB ? '' : 'trama'} style={{ '--f': proporcion(fila.b) } as CSSProperties} />
      </span>
      <span className={ganaB ? 'valor valor-b gana' : 'valor valor-b'}>{formatear(fila.b)}</span>
    </li>
  )
}

function textoResultado(fila: FilaCaraACara, nombreA: string, nombreB: string): string {
  if (fila.ganador === 'empate') {
    return 'Empate'
  }
  const ganador = fila.ganador === 'a' ? nombreA : nombreB
  const diferencia = Math.abs(fila.a - fila.b)
  if (fila.esPorcentaje) {
    return `Gana ${ganador} por ${formatearNumero(diferencia)} puntos`
  }
  return `Gana ${ganador} por ${formatearNumero(diferencia)}`
}
