import { useEffect, useRef, useState } from 'react'

/** Marca un bloque como «visto» la primera vez que entra en pantalla (para animarlo entonces). */
export function useVisto<T extends Element>() {
  const referencia = useRef<T>(null)
  // Sin IntersectionObserver (navegadores muy viejos) se muestra todo desde el principio.
  const [visto, setVisto] = useState(() => !('IntersectionObserver' in window))

  useEffect(() => {
    const elemento = referencia.current
    if (elemento === null || visto) return
    const observador = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((entrada) => entrada.isIntersecting)) {
          setVisto(true)
          observador.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    observador.observe(elemento)
    return () => observador.disconnect()
  }, [visto])

  return [referencia, visto] as const
}
