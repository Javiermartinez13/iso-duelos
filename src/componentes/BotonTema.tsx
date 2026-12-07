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
    <button
      className="boton"
      type="button"
      onClick={cambiar}
      aria-label={esOscuro ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
    >
      {esOscuro ? 'Cartel de día' : 'Cartel de noche'}
    </button>
  )
}
