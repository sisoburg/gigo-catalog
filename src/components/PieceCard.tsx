import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Piece } from '../data/types'
import { useLanguage } from '../i18n/LanguageContext'
import { setPendingTransition } from '../transitionStore'
import { formatPrice } from '../lib/formatPrice'
import styles from './PieceCard.module.css'

interface PieceCardProps {
  piece: Piece
  index: number
  active: boolean
  /** Scrolls this card into the centered/focused position without entering it. */
  onFocusCard: () => void
}

const LONG_PRESS_MS = 280
const AUTO_CYCLE_MS = 650
const MOVE_CANCEL_THRESHOLD = 8
const HINT_MS = 3400
const HINT_SEEN_KEY = 'gigo-peek-hint-seen'

// The hold-to-browse gesture is invisible, so on touch devices the first
// peekable card to become active shows a short hint — once per session, and
// never again after the visitor has actually used the gesture.
const hintSeen = () => {
  try {
    return sessionStorage.getItem(HINT_SEEN_KEY) === '1'
  } catch {
    return true
  }
}
const markHintSeen = () => {
  try {
    sessionStorage.setItem(HINT_SEEN_KEY, '1')
  } catch {
    /* storage unavailable — hint is simply skipped */
  }
}

export function PieceCard({ piece, index, active, onFocusCard }: PieceCardProps) {
  const { locale } = useLanguage()
  const navigate = useNavigate()
  const imgRef = useRef<HTMLImageElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [previewIndex, setPreviewIndex] = useState(0)
  const [peeking, setPeeking] = useState(false)
  const [showHint, setShowHint] = useState(false)

  const previewPhotos = piece.gallery.filter((m) => m.kind === 'photo').slice(0, 5)
  const canPeek = previewPhotos.length > 1
  // Only the cover loads up front. The other preview photos (up to 4 more
  // per card, ~70 images across the carousel) load once the card is centred
  // or a pointer reaches it, which is the only time they can be seen.
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (active) setArmed(true)
  }, [active])

  useEffect(() => {
    if (!active || !canPeek || hintSeen()) return
    if (!window.matchMedia('(hover: none)').matches) return
    markHintSeen()
    setShowHint(true)
    const t = window.setTimeout(() => setShowHint(false), HINT_MS)
    return () => window.clearTimeout(t)
  }, [active, canPeek])

  const enter = () => {
    const img = imgRef.current
    if (img) setPendingTransition({ slug: piece.slug, rect: img.getBoundingClientRect(), src: piece.cover.large })
    navigate(`/piece/${piece.slug}/`)
  }

  // First click on an un-focused card just brings it to center (matches
  // scrolling there by hand); a click once it's already centered opens it —
  // the "View piece" button in the caption is the same action made explicit.
  const handleImageClick = () => {
    if (active) enter()
    else onFocusCard()
  }

  const handleImageKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleImageClick()
    }
  }

  const handleViewClick = (e: ReactMouseEvent) => {
    e.preventDefault()
    enter()
  }

  // --- desktop: moving across the image scrubs through the gallery ---
  const handleMouseMove = useCallback(
    (e: ReactMouseEvent<HTMLDivElement>) => {
      if (!canPeek) return
      const rect = wrapRef.current?.getBoundingClientRect()
      if (!rect) return
      const ratio = Math.min(0.999, Math.max(0, (e.clientX - rect.left) / rect.width))
      setPreviewIndex(Math.floor(ratio * previewPhotos.length))
      setPeeking(true)
    },
    [canPeek, previewPhotos.length],
  )
  const handleMouseLeave = useCallback(() => {
    setPeeking(false)
    setPreviewIndex(0)
  }, [])

  // --- touch: a long press auto-cycles through the gallery ---
  const pressState = useRef<{ startX: number; startY: number; longPressTimer?: number; cycleTimer?: number }>({
    startX: 0,
    startY: 0,
  })

  const stopCycle = useCallback(() => {
    const state = pressState.current
    if (state.longPressTimer) window.clearTimeout(state.longPressTimer)
    if (state.cycleTimer) window.clearInterval(state.cycleTimer)
    state.longPressTimer = undefined
    state.cycleTimer = undefined
    setPeeking(false)
    setPreviewIndex(0)
  }, [])

  const handleTouchStart = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'touch' || !canPeek) return
      pressState.current.startX = e.clientX
      pressState.current.startY = e.clientY
      pressState.current.longPressTimer = window.setTimeout(() => {
        setPeeking(true)
        setShowHint(false)
        let i = 0
        pressState.current.cycleTimer = window.setInterval(() => {
          i = (i + 1) % previewPhotos.length
          setPreviewIndex(i)
        }, AUTO_CYCLE_MS)
      }, LONG_PRESS_MS)
    },
    [canPeek, previewPhotos.length],
  )
  const handleTouchMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') return
    const dx = e.clientX - pressState.current.startX
    const dy = e.clientY - pressState.current.startY
    if (Math.hypot(dx, dy) > MOVE_CANCEL_THRESHOLD) {
      if (pressState.current.longPressTimer) window.clearTimeout(pressState.current.longPressTimer)
      stopCycle()
    }
  }, [stopCycle])
  const handleTouchEnd = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'touch') return
      if (pressState.current.longPressTimer) window.clearTimeout(pressState.current.longPressTimer)
      stopCycle()
    },
    [stopCycle],
  )

  return (
    <div className={active ? `${styles.card} ${styles.active}` : styles.card} data-carousel-item={index}>
      <div
        ref={wrapRef}
        className={styles.imageWrap}
        role="button"
        tabIndex={0}
        aria-label={active ? (locale === 'he' ? `פתיחת ${piece.name[locale]}` : `Open ${piece.name[locale]}`) : piece.name[locale]}
        onClick={handleImageClick}
        onKeyDown={handleImageKeyDown}
        onPointerEnter={() => setArmed(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onPointerDown={handleTouchStart}
        onPointerMove={handleTouchMove}
        onPointerUp={handleTouchEnd}
        onPointerCancel={handleTouchEnd}
        onContextMenu={(e) => e.preventDefault()}
      >
        {previewPhotos.map((photo, i) => (i > 0 && !armed ? null : (
          <img
            key={i}
            ref={i === 0 ? imgRef : undefined}
            className={i === previewIndex ? `${styles.image} ${styles.imageShown}` : styles.image}
            src={photo.medium}
            alt={i === 0 ? piece.cover.alt[locale] : ''}
            aria-hidden={i === 0 ? undefined : true}
            loading={index < 2 && i === 0 ? 'eager' : 'lazy'}
          />
        )))}
        {showHint && (
          <div className={styles.holdHint} aria-hidden="true">
            {locale === 'he' ? 'החזיקו לחיצה לדפדוף בתמונות' : 'Press & hold to browse photos'}
          </div>
        )}
        {canPeek && (
          <div className={peeking ? `${styles.peekDots} ${styles.peekDotsVisible}` : styles.peekDots} aria-hidden="true">
            {previewPhotos.map((_, i) => (
              <span key={i} className={i === previewIndex ? styles.peekDotActive : styles.peekDot} />
            ))}
          </div>
        )}
      </div>
      <div className={styles.caption}>
        <h3 className={styles.name}>{piece.name[locale]}</h3>
        <p className={styles.materials}>{piece.materials[locale]}</p>
        <p className={styles.price}>{formatPrice(piece.price, locale)}</p>
        <Link
          to={`/piece/${piece.slug}/`}
          className={active ? `${styles.viewButton} ${styles.viewButtonVisible}` : styles.viewButton}
          tabIndex={active ? 0 : -1}
          onClick={handleViewClick}
        >
          {locale === 'he' ? 'צפייה בפריט ←' : 'View piece →'}
        </Link>
      </div>
    </div>
  )
}
