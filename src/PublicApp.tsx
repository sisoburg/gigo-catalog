import { useLayoutEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { LanguageProvider } from './i18n/LanguageContext'
import { CatalogProvider } from './data/CatalogContext'
import { SiteHeader } from './components/SiteHeader'
import { BackToTop } from './components/BackToTop'
import { PageViewTracker } from './components/PageViewTracker'
import { Footer } from './components/Footer'
import { fieldFor } from './lib/field'
import { Home } from './pages/Home'
import { Custom } from './pages/Custom'
import { Shop } from './pages/Shop'
import { About } from './pages/About'
import { PieceDetail } from './pages/PieceDetail'

export function PublicApp() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    document.documentElement.dataset.field = fieldFor(pathname)
    return () => {
      delete document.documentElement.dataset.field
    }
  }, [pathname])

  return (
    <LanguageProvider>
      <CatalogProvider>
        <a className="skipLink" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>
          Skip to content
        </a>
        <SiteHeader />
        <PageViewTracker />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop/:category?" element={<Shop />} />
          <Route path="/about" element={<About />} />
          <Route path="/custom" element={<Custom />} />
          <Route path="/piece/:slug" element={<PieceDetail />} />
        </Routes>
        <Footer />
        <BackToTop />
      </CatalogProvider>
    </LanguageProvider>
  )
}
