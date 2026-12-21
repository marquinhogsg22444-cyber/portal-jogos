import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { GamesProvider } from './context/GamesContext'
import { InstgameProvider } from './context/InstgameContext'
import Admin from './pages/Admin'
import Categories from './pages/Categories'
import Game from './pages/Game'
import Home from './pages/Home'
import NotFoundPage from './pages/NotFoundPage'

function App() {
  return (
    <HashRouter>
      <GamesProvider>
        <InstgameProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="categorias" element={<Categories />} />
              <Route path="admin" element={<Admin />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
            <Route path="jogo/:id" element={<Game />} />
          </Routes>
        </InstgameProvider>
      </GamesProvider>
    </HashRouter>
  )
}

export default App
