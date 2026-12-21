import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { scrollToId } from './SmoothScroll'
import { InstagramLink } from './InstagramLink'
import { LanguageSwitch } from './LanguageSwitch'
import styles from './SiteHeader.module.css'

/** Floating header. At the very top it's transparent (light over the home
 *  hero, dark elsewhere); once the page scrolls it gets a warm-white backing
 *  so it never sits on top of body text or photo labels, and on the way down
 *  it slides away to give a phone screen back its full height. */
export function SiteHeader() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { locale } = useLanguage()
  const he = locale === 'he'
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    if (pathname === '/') scrollToId(id)
    else navigate(`/#${id}`)
  }
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY
    let frame = 0
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const y = window.scrollY
        setScrolled(y > 24)
        // Small dead zone so a finger's jitter doesn't flicker it.
        if (Math.abs(y - lastY) > 6) {
          setHidden(y > lastY && y > 160)
          lastY = y
        }
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // The home page opens on photos, the custom page on brand red.
  const overHero = (pathname === '/' || pathname.startsWith('/custom')) && !scrolled
  const className = [styles.header, scrolled && styles.scrolled, overHero && styles.overHero, hidden && styles.hidden]
    .filter(Boolean)
    .join(' ')

  return (
    <header className={className}>
      <InstagramLink />
      <nav className={styles.nav} aria-label={he ? 'ניווט ראשי' : 'Main'}>
        <a href="/#collection" onClick={go('collection')}>{he ? 'קולקציה' : 'Collection'}</a>
        <Link to="/custom/">{he ? 'בהתאמה אישית' : 'Custom'}</Link>
        <a href="/#about" onClick={go('about')} className={styles.optional}>{he ? 'אודות' : 'About'}</a>
        <a href="/#contact" onClick={go('contact')}>{he ? 'צור קשר' : 'Contact'}</a>
      </nav>
      <LanguageSwitch />
    </header>
  )
}
