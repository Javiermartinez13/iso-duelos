import { useEffect, useState } from 'react'

const CLAVE = 'descanso'

/**
 * Detalle escondido: al escribir «descanso» en cualquier página, los dos
 * equipos cambian de campo (se intercambian las tintas naranja y verde).
 * La pista está en la consola del navegador, para quien curiosee el código.
 */
export function CambioDeCampo() {
  const [aviso, setAviso] = useState(false)

  useEffect(() => {
    console.info('%c¿Curioseando el código? Escribe «descanso» en cualquier página.', 'font: 700 14px sans-serif; color: #ff5f1f')
    let tecleado = ''
    function alTeclear(evento: KeyboardEvent) {
      const enCampoDeTexto = evento.target instanceof HTMLInputElement || evento.target instanceof HTMLTextAreaElement
      if (enCampoDeTexto || evento.key.length !== 1) return
      tecleado = (tecleado + evento.key.toLowerCase()).slice(-CLAVE.length)
      if (tecleado === CLAVE) {
        document.documentElement.classList.toggle('campo-cambiado')
        setAviso(true)
      }
    }
    document.addEventListener('keydown', alTeclear)
    return () => document.removeEventListener('keydown', alTeclear)
  }, [])

  useEffect(() => {
    if (!aviso) return
    const espera = window.setTimeout(() => setAviso(false), 2600)
    return () => window.clearTimeout(espera)
  }, [aviso])

  return (
    <div className={aviso ? 'aviso-descanso visible' : 'aviso-descanso'} role="status" aria-live="polite">
      {aviso && 'Descanso: cambio de campo'}
    </div>
  )
}
