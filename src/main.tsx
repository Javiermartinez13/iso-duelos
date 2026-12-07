import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource/big-shoulders-display/800'
import '@fontsource/big-shoulders-display/900'
import '@fontsource/alfa-slab-one/400'
import '@fontsource/familjen-grotesk/400'
import '@fontsource/familjen-grotesk/500'
import '@fontsource/familjen-grotesk/600'
import '@fontsource/familjen-grotesk/700'
import './estilos/base.css'
import { App } from './App'

// BASE_URL termina en «/»; React Router quiere el basename sin ella.
const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
