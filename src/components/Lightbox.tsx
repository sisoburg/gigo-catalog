import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from '../i18n/LanguageContext'
import styles from './Lightbox.module.css'

interface LightboxProps {
  src: string
  alt: string
  onClose: () => void
  /** Caps the zoomed width in pixels, for small source photos. */
  maxZoomWidth?: number
  /** Leaves the page faintly visible behind; clicking outside the photo closes. */
  seeThrough?: boolean
}

/** Full-screen photo view. Opens fitted to the screen; a tap zooms to 2.5x
 *  on the spot that was tapped, and the zoomed photo pans by dragging (it's
 *  a native scroll area, so it moves with the finger and with momentum).
 *  Pinch-zoom also keeps working, since nothing here blocks it. */
export function Lightbox({ src, alt, onClose, maxZoomWidth, seeThrough }: LightboxProps) {
  const { locale } = useLanguage()
  const [zoomed, setZoomed] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const toggleZoom = (e: ReactMouseEvent<HTMLImageElement>) => {
    const box = scrollRef.current
    if (!box) return
    if (zoomed) {
      setZoomed(false)
      return
    }
    // Remember where on the photo the tap landed (0..1), then scroll the
    // enlarged photo so that same point sits under the finger.
    const rect = e.currentTarget.getBoundingClientRect()
    const fx = (e.clientX - rect.left) / rect.width
    const fy = (e.clientY - rect.top) / rect.height
    setZoomed(true)
    requestAnimationFrame(() => {
      const img = box.querySelector('img')
      if (!img) return
      box.scrollLeft = fx * img.offsetWidth - box.clientWidth / 2
      box.scrollTop = fy * img.offsetHeight - box.clientHeight / 2
    })
  }

  return createPortal(
    <div className={seeThrough ? `${styles.overlay} ${styles.seeThrough}` : styles.overlay} role="dialog" aria-modal="true" aria-label={alt} data-lenis-prevent>
      <div
        ref={scrollRef}
        className={zoomed ? `${styles.scroller} ${styles.scrollerZoomed}` : styles.scroller}
        onClick={(e) => seeThrough && e.target === e.currentTarget && onClose()}
      >
        <img src={src} alt={alt} className={zoomed ? `${styles.image} ${styles.imageZoomed}` : styles.image} style={zoomed && maxZoomWidth ? { maxWidth: maxZoomWidth } : undefined} onClick={toggleZoom} draggable={false} />
      </div>
      <button ref={closeRef} type="button" className={styles.close} onClick={onClose} aria-label={locale === 'he' ? 'סגירה' : 'Close'}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path d="M2 2l14 14M16 2L2 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      <p className={styles.hint} aria-hidden="true">
        {zoomed ? (locale === 'he' ? 'גררו להזזה · הקישו להקטנה' : 'Drag to move · tap to zoom out') : locale === 'he' ? 'הקישו להגדלה' : 'Tap to zoom'}
      </p>
    </div>,
    document.body,
  )
}
