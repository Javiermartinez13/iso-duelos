const ESPACIO_FINO = ' '

/** 31.1 -> "31,1". El formato español de la web en un solo sitio. */
export function formatearNumero(valor: number, decimales = 1): string {
  return valor.toLocaleString('es-ES', {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
    useGrouping: false,
  })
}

/** 55.3 -> "55,3 %" con espacio fino, como en la tipografía española cuidada. */
export function formatearPorcentaje(valor: number, decimales = 1): string {
  return `${formatearNumero(valor, decimales)}${ESPACIO_FINO}%`
}

/** '2026-04-10' -> '10 abr'. Se fija el mediodía para que la zona horaria no cambie el día. */
export function formatearFecha(fechaIso: string): string {
  const fecha = new Date(`${fechaIso}T12:00:00`)
  return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '')
}

/** '2026-04-12' -> '12 de abril de 2026'. */
export function formatearFechaLarga(fechaIso: string): string {
  const fecha = new Date(`${fechaIso}T12:00:00`)
  return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
}
