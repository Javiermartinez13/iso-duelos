import { Component, type ReactNode } from 'react'
import { ErrorDatos } from './Estados'

interface Props {
  children: ReactNode
}

interface Estado {
  hayError: boolean
}

/**
 * Red de seguridad: si algo falla al pintar una página, se muestra el estado de
 * error de la web en lugar de dejarla en blanco. Tiene que ser una clase porque
 * React solo permite capturar errores de pintado con componentes de clase.
 */
export class LimiteDeError extends Component<Props, Estado> {
  state: Estado = { hayError: false }

  static getDerivedStateFromError(): Estado {
    return { hayError: true }
  }

  componentDidCatch(error: unknown) {
    console.error('Error al pintar la página:', error)
  }

  render() {
    if (this.state.hayError) {
      return <ErrorDatos reintentar={() => location.reload()} />
    }
    return this.props.children
  }
}
