import { useSyncExternalStore } from 'react'

const CONSULTA = '(max-width: 760px)'

function suscribirse(avisar: () => void) {
  const lista = window.matchMedia(CONSULTA)
  lista.addEventListener('change', avisar)
  return () => lista.removeEventListener('change', avisar)
}

/** true en pantallas de móvil. Para los gráficos SVG que necesitan otro formato, no solo otro tamaño. */
export function useEsMovil(): boolean {
  return useSyncExternalStore(suscribirse, () => window.matchMedia(CONSULTA).matches)
}
