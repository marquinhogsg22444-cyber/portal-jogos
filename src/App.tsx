import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { GamesProvider } from './context/GamesContext'
import AdminPage from './pages/AdminPage'
import CategoriesPage from './pages/CategoriesPage'
import GamePage from './pages/GamePage'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'

function App() {
  return (
    <HashRouter>
      <GamesProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="categorias" element={<CategoriesPage />} />
            <Route path="admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="jogo/:gameId" element={<GamePage />} />
        </Routes>
      </GamesProvider>
    </HashRouter>
  )
}

export default App
