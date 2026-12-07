import type { CSSProperties } from 'react'

const GIROS = [-0.6, 0.45, -0.3, 0.6, -0.45]

/** Las conclusiones automáticas, impresas como tiras de papel pegadas en el cartel. */
export function Cronica({ frases }: { frases: string[] }) {
  return (
    <section className="cronica" aria-labelledby="titulo-cronica" data-captura="conclusiones">
      <h2 className="titulo" id="titulo-cronica">
        La crónica
      </h2>
      <p className="nota">Frases calculadas a partir de los números de la temporada, no escritas a mano.</p>
      <ul className="tiras">
        {frases.map((frase, indice) => (
          <li key={frase} className="tira" style={{ '--giro': `${GIROS[indice % GIROS.length]}deg` } as CSSProperties}>
            <p>{frase}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
