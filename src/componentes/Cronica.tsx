/**
 * Las conclusiones automáticas maquetadas como una crónica de periódico: la
 * diferencia más llamativa hace de titular y el resto va en columnas.
 */
export function Cronica({ frases }: { frases: string[] }) {
  const [titular, ...resto] = frases
  if (titular === undefined) {
    return null
  }
  return (
    <section className="cronica" aria-labelledby="titulo-cronica" data-captura="conclusiones">
      <h2 className="solo-lector" id="titulo-cronica">
        La crónica
      </h2>
      <p className="cronica-titular">{titular}</p>
      <p className="cronica-firma">Crónica escrita automáticamente a partir de los números de la temporada.</p>
      <div className="cronica-columnas">
        {resto.map((frase) => (
          <p key={frase}>{frase}</p>
        ))}
      </div>
    </section>
  )
}
