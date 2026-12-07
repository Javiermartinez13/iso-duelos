import { Route, Routes } from 'react-router'
import { Marco } from './componentes/Marco'
import { Acerca } from './paginas/Acerca'
import { Comparar } from './paginas/Comparar'
import { Inicio } from './paginas/Inicio'
import { Jugador } from './paginas/Jugador'
import { NoEncontrada } from './paginas/NoEncontrada'

export function App() {
  return (
    <Routes>
      <Route element={<Marco />}>
        <Route index element={<Inicio />} />
        <Route path="comparar" element={<Comparar />} />
        <Route path="comparar/:slugA/:slugB" element={<Comparar />} />
        <Route path="jugador/:slug" element={<Jugador />} />
        <Route path="acerca" element={<Acerca />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  )
}
