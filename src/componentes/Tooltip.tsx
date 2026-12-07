import { useEffect, useLayoutEffect, useRef, useState } from 'react'

interface Estado {
  texto: string
  x: number
  y: number
}

/**
 * Un único tooltip para toda la web. Cualquier elemento con `data-tip`
 * lo muestra al pasar el ratón, al tocarlo o al llegar con el teclado.
 * Los saltos de línea del texto se respetan.
 */
export function Tooltip() {
  const [estado, setEstado] = useState<Estado | null>(null)
  const caja = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function buscar(objetivo: EventTarget | null): HTMLElement | null {
      if (!(objetivo instanceof Element)) return null
      return objetivo.closest<HTMLElement>('[data-tip]')
    }
    function conPuntero(evento: PointerEvent) {
      const elemento = buscar(evento.target)
      if (elemento === null) {
        setEstado(null)
        return
      }
      setEstado({ texto: elemento.dataset.tip ?? '', x: evento.clientX, y: evento.clientY })
    }
    function conFoco(evento: FocusEvent) {
      const elemento = buscar(evento.target)
      if (elemento === null) {
        setEstado(null)
        return
      }
      const caja = elemento.getBoundingClientRect()
      setEstado({ texto: elemento.dataset.tip ?? '', x: caja.left + caja.width / 2, y: caja.bottom })
    }
    function conTecla(evento: KeyboardEvent) {
      if (evento.key === 'Escape') setEstado(null)
    }
    document.addEventListener('pointermove', conPuntero)
    document.addEventListener('pointerdown', conPuntero)
    document.addEventListener('focusin', conFoco)
    document.addEventListener('keydown', conTecla)
    return () => {
      document.removeEventListener('pointermove', conPuntero)
      document.removeEventListener('pointerdown', conPuntero)
      document.removeEventListener('focusin', conFoco)
      document.removeEventListener('keydown', conTecla)
    }
  }, [])

  // Recoloca la caja antes de pintar, para que no se vea un instante en la posición anterior.
  useLayoutEffect(() => {
    const elemento = caja.current
    if (elemento === null || estado === null) return
    const medida = elemento.getBoundingClientRect()
    let x = Math.min(window.innerWidth - medida.width - 8, estado.x + 14)
    let y = estado.y + 16
    if (y + medida.height > window.innerHeight - 8) {
      y = estado.y - medida.height - 12
    }
    x = Math.max(8, x)
    y = Math.max(8, y)
    elemento.style.left = `${x}px`
    elemento.style.top = `${y}px`
  }, [estado])

  return (
    <div ref={caja} className={estado ? 'tooltip visible' : 'tooltip'} role="tooltip" aria-hidden={estado === null}>
      {estado?.texto}
    </div>
  )
}
