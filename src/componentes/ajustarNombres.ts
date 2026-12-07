/** Escala cada línea del apellido para que llene el ancho de su columna. */
export function ajustarNombres(zona: HTMLElement) {
  const tope = window.innerWidth <= 760 ? 150 : 250
  for (const lado of zona.querySelectorAll<HTMLElement>('.lado')) {
    const ancho = lado.clientWidth
    for (const linea of lado.querySelectorAll<HTMLElement>('.linea.ajustada')) {
      linea.style.fontSize = '100px'
      linea.style.display = 'inline-block'
      const medida = linea.getBoundingClientRect().width
      linea.style.fontSize = `${Math.min(tope, Math.floor(((100 * ancho) / medida) * 0.995))}px`
      linea.style.display = 'block'
    }
  }
}
