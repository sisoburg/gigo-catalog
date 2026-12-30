import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { scrollToId } from './SmoothScroll'
import { Wordmark } from './Wordmark'
import styles from './SiteHeader.module.css'

/** Bare text on the page's own paper. It slides away on the way down and comes
 *  back, on a solid strip of that paper, on the way up. */
export function SiteHeader() {
  const { pathname } = useLocation()
  const { locale, toggleLocale } = useLanguage()
  const he = locale === 'he'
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

  // The home page opens on the wall-sized wordmark; no need for a second one.
  const showMark = pathname !== '/' || scrolled
  const className = [styles.header, scrolled && styles.scrolled, hidden && styles.hidden].filter(Boolean).join(' ')

  return (
    <header className={className}>
      <Link to="/" className={showMark ? styles.mark : `${styles.mark} ${styles.markOff}`} tabIndex={showMark ? 0 : -1} aria-hidden={!showMark}>
        <Wordmark title="GIGO" />
      </Link>
      <nav className={styles.nav} aria-label={he ? 'ניווט ראשי' : 'Main'}>
        <NavLink to="/shop/">{he ? 'תכשיטים' : 'Shop'}</NavLink>
        <NavLink to="/custom/">{he ? 'התאמה אישית' : 'Custom'}</NavLink>
        <NavLink to="/about/">{he ? 'אודות' : 'About'}</NavLink>
      </nav>
      <div className={styles.utility}>
        <a
          href="#contact"
          className={styles.optional}
          onClick={(e) => {
            e.preventDefault()
            scrollToId('contact')
          }}
        >
          {he ? 'צור קשר' : 'Contact'}
        </a>
        <button type="button" onClick={toggleLocale} lang={he ? 'en' : 'he'} aria-label={he ? 'Switch to English' : 'עבור לעברית'}>
          <span className={styles.long}>{he ? 'English' : 'עברית'}</span>
          <span className={styles.short}>{he ? 'EN' : 'עב'}</span>
        </button>
      </div>
    </header>
  )
}
