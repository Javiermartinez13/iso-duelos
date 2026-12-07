import { useState } from 'react'

type Tema = 'claro' | 'oscuro'

function temaActual(): Tema {
  return document.documentElement.getAttribute('data-tema') === 'oscuro' ? 'oscuro' : 'claro'
}

/** Alterna entre el cartel de día y el de noche y recuerda la elección. */
export function BotonTema() {
  const [tema, setTema] = useState<Tema>(temaActual)

  function cambiar() {
    const nuevo: Tema = tema === 'oscuro' ? 'claro' : 'oscuro'
    document.documentElement.setAttribute('data-tema', nuevo)
    try {
      localStorage.setItem('iso-tema', nuevo)
    } catch {
      // Sin almacenamiento (modo privado): el tema funciona igual, solo no se recuerda.
    }
    setTema(nuevo)
  }

  const esOscuro = tema === 'oscuro'
  return (
    // El nombre accesible empieza por el texto visible, para que también funcione por voz
    // («pulsa Cartel de noche»); la aclaración solo la oyen los lectores de pantalla.
    <button className="boton" type="button" onClick={cambiar}>
      {esOscuro ? 'Cartel de día' : 'Cartel de noche'}
      <span className="solo-lector">{esOscuro ? ' (tema claro)' : ' (tema oscuro)'}</span>
    </button>
  )
}
