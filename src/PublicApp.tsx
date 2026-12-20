import { Routes, Route } from 'react-router-dom'
import { LanguageProvider } from './i18n/LanguageContext'
import { CatalogProvider } from './data/CatalogContext'
import { SiteHeader } from './components/SiteHeader'
import { BackToTop } from './components/BackToTop'
import { PageViewTracker } from './components/PageViewTracker'
import { Footer } from './components/Footer'
import { Home } from './pages/Home'
import { PieceDetail } from './pages/PieceDetail'

export function PublicApp() {
  return (
    <LanguageProvider>
      <CatalogProvider>
        <SiteHeader />
        <PageViewTracker />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/piece/:slug" element={<PieceDetail />} />
        </Routes>
        <Footer />
        <BackToTop />
      </CatalogProvider>
    </LanguageProvider>
  )
}
