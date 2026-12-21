import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.tsx'

// O index.html traz tags estáticas (title, description, Open Graph) para robôs
// que não executam JavaScript. No React 19 o Helmet injeta as suas próprias
// tags sem substituir as estáticas, então removemos o fallback antes de montar
// o app para não duplicar title/meta/link.
document
  .querySelectorAll('[data-seo-fallback]')
  .forEach((element) => element.remove())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>,
)
