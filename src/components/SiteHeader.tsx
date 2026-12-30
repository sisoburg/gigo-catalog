import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { scrollToId } from './SmoothScroll'
import { Wordmark } from './Wordmark'
import styles from './SiteHeader.module.css'

/** GIGO at one end, the menu button at the other; everything else is in the
 *  menu, which fills the screen in blue. The home page opens on the wall-sized
 *  wordmark, so there the small one waits until you scroll. The bar slides away
 *  on the way down and comes back on the way up. */
export function SiteHeader() {
  const { pathname } = useLocation()
  const { locale, toggleLocale } = useLanguage()
  const he = locale === 'he'
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDialogElement>(null)

  // A native modal dialog: it keeps the focus inside, closes on Escape and
  // hands the focus back to the button.
  const openMenu = () => {
    menuRef.current?.showModal()
    setOpen(true)
  }
  const closeMenu = useCallback(() => menuRef.current?.close(), [])

  useEffect(() => {
    if (!open) return
    const previous = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = previous
    }
  }, [open])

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

  const showMark = pathname !== '/' || scrolled
  const className = [styles.header, scrolled && styles.scrolled, hidden && styles.hidden].filter(Boolean).join(' ')

  return (
    <header className={className}>
      <Link to="/" className={showMark ? styles.mark : `${styles.mark} ${styles.markOff}`}>
        <Wordmark title="GIGO" />
      </Link>
      <button type="button" className={styles.toggle} onClick={openMenu} aria-label={he ? 'תפריט' : 'Menu'} aria-haspopup="dialog" aria-expanded={open}>
        <span className={styles.bars} aria-hidden="true" />
      </button>
      <dialog
        ref={menuRef}
        className={styles.menu}
        data-field="blue"
        aria-label={he ? 'תפריט' : 'Menu'}
        onClose={() => setOpen(false)}
        data-lenis-prevent
      >
        <div className={styles.sheet}>
          <button type="button" className={`${styles.toggle} ${styles.close}`} onClick={closeMenu} aria-label={he ? 'סגירת התפריט' : 'Close menu'}>
            <span className={styles.cross} aria-hidden="true" />
          </button>
          <nav className={styles.nav} aria-label={he ? 'ניווט ראשי' : 'Main'}>
            <NavLink to="/shop/" onClick={closeMenu}>
              {he ? 'תכשיטים' : 'Shop'}
            </NavLink>
            <NavLink to="/custom/" onClick={closeMenu}>
              {he ? 'התאמה אישית' : 'Custom'}
            </NavLink>
            <NavLink to="/about/" onClick={closeMenu}>
              {he ? 'אודות' : 'About'}
            </NavLink>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault()
                closeMenu()
                // Once the page can scroll again.
                requestAnimationFrame(() => requestAnimationFrame(() => scrollToId('contact')))
              }}
            >
              {he ? 'צור קשר' : 'Contact'}
            </a>
          </nav>
          <button
            type="button"
            className={styles.language}
            onClick={() => {
              toggleLocale()
              closeMenu()
            }}
            lang={he ? 'en' : 'he'}
            aria-label={he ? 'Switch to English' : 'עבור לעברית'}
          >
            {he ? 'English' : 'עברית'}
          </button>
        </div>
      </dialog>
    </header>
  )
}
