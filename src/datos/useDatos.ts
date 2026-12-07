import { useEffect, useRef, useState } from 'react'
import { cargarIndice, cargarJugador, JugadorNoEncontrado } from './cargar'
import type { Indice, Jugador } from './tipos'

export type Estado<T> =
  | { tipo: 'cargando' }
  | { tipo: 'listo'; datos: T }
  | { tipo: 'no-encontrado' }
  | { tipo: 'error'; reintentar: () => void }

function useCarga<T>(clave: string, cargar: () => Promise<T>): Estado<T> {
  const [resultado, setResultado] = useState<{ clave: string; estado: Estado<T> } | null>(null)
  const [intento, setIntento] = useState(0)
  // La función de carga cambia en cada render; la clave y el intento deciden cuándo recargar.
  const ultimaCarga = useRef(cargar)
  useEffect(() => {
    ultimaCarga.current = cargar
  })

  // Al reintentar se borra el error para que se vea «cargando» mientras llega la respuesta.
  function reintentar() {
    setResultado(null)
    setIntento((n) => n + 1)
  }

  useEffect(() => {
    let vigente = true
    ultimaCarga.current().then(
      (datos) => {
        if (vigente) setResultado({ clave, estado: { tipo: 'listo', datos } })
      },
      (error: unknown) => {
        if (!vigente) return
        if (error instanceof JugadorNoEncontrado) {
          setResultado({ clave, estado: { tipo: 'no-encontrado' } })
        } else {
          setResultado({ clave, estado: { tipo: 'error', reintentar } })
        }
      },
    )
    return () => {
      vigente = false
    }
  }, [clave, intento])

  // Mientras llega la respuesta de la clave nueva, no se muestran datos de la anterior.
  if (resultado === null || resultado.clave !== clave) {
    return { tipo: 'cargando' }
  }
  return resultado.estado
}

export function useIndice(): Estado<Indice> {
  return useCarga('indice', cargarIndice)
}

export function useJugadores(slugs: string[]): Estado<Jugador[]> {
  return useCarga(slugs.join('|'), () => Promise.all(slugs.map(cargarJugador)))
}
