import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import gsap from 'gsap'
import { useLanguage } from '../i18n/LanguageContext'
import { useCatalog } from '../data/CatalogContext'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { consumePendingTransition } from '../transitionStore'
import { recordView, getRecentlyViewed } from '../lib/recentlyViewed'
import { formatPrice } from '../lib/formatPrice'
import { Gallery } from '../components/Gallery'
import { PieceRow } from '../components/PieceRow'
import { PieceContactBar } from '../components/PieceContactBar'
import { RingSizer } from '../components/ringsizer/RingSizer'
import { Arrow } from '../components/Arrow'
import { CATEGORIES, categoryPath } from '../lib/categories'
import type { Piece } from '../data/types'
import styles from './PieceDetail.module.css'

const RELATED_COUNT = 4

/** Next pieces after the current one, wrapping around: its own category first,
 *  then the rest of the catalog. */
function pickRelated(pieces: Piece[], current: Piece): Piece[] {
  const index = pieces.findIndex((p) => p.slug === current.slug)
  if (index === -1) return []
  const others = [...pieces.slice(index + 1), ...pieces.slice(0, index)]
  const same = others.filter((p) => p.category === current.category)
  return [...same, ...others.filter((p) => !same.includes(p))].slice(0, RELATED_COUNT)
}

export function PieceDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { locale } = useLanguage()
  const { pieces, loading, error } = useCatalog()
  const piece = pieces.find((p) => p.slug === slug)
  const heroImgRef = useRef<HTMLImageElement>(null)
  const [overlayVisible, setOverlayVisible] = useState(false)
  const infoRef = useScrollReveal<HTMLDivElement>()
  const transitionRanRef = useRef(false)

  useEffect(() => {
    if (piece) recordView(piece.slug)
  }, [piece])

  // Keep the tab title in step with the page (matches the prerendered <title>).
  useEffect(() => {
    if (!piece) return
    const previous = document.title
    document.title = `${piece.name.en} · ${piece.name.he} | GIGO Jewelry גיגו תכשיטים`
    return () => {
      document.title = previous
    }
  }, [piece])

  // The signature moment: the clicked carousel card's cover image morphs
  // into place over the real (fading-in) hero image, then disappears.
  // Guarded to run once: `piece` only becomes defined once the catalog
  // finishes loading, so this effect fires on that transition, not on mount.
  useLayoutEffect(() => {
    if (!piece || transitionRanRef.current) return
    const pending = consumePendingTransition(piece.slug)
    const heroImg = heroImgRef.current
    if (!pending || !heroImg) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    transitionRanRef.current = true

    const targetRect = heroImg.getBoundingClientRect()
    const overlay = document.createElement('img')
    overlay.src = pending.src
    overlay.className = styles.transitionClone
    overlay.style.top = `${pending.rect.top}px`
    overlay.style.left = `${pending.rect.left}px`
    overlay.style.width = `${pending.rect.width}px`
    overlay.style.height = `${pending.rect.height}px`
    document.body.appendChild(overlay)
    setOverlayVisible(true)

    gsap.to(overlay, {
      top: targetRect.top,
      left: targetRect.left,
      width: targetRect.width,
      height: targetRect.height,
      duration: 0.6,
      ease: 'power3.inOut',
      onComplete: () => {
        overlay.remove()
        setOverlayVisible(false)
      },
    })

    return () => overlay.remove()
  }, [piece])

  if (loading) {
    return (
      <main className={styles.main} aria-busy="true">
        <div className={styles.loadingMark} />
      </main>
    )
  }

  if (error) {
    return (
      <main id="main" tabIndex={-1} className={styles.main}>
        <p>{locale === 'he' ? 'שגיאה בטעינת הפריט. נסו לרענן.' : 'Something went wrong loading this piece. Try refreshing.'}</p>
        <Link to="/shop/" className={styles.back}>
          <Arrow back /> {locale === 'he' ? 'לכל התכשיטים' : 'All pieces'}
        </Link>
      </main>
    )
  }

  if (!piece) {
    return (
      <main id="main" tabIndex={-1} className={styles.main}>
        <p>{locale === 'he' ? 'הפריט לא נמצא' : 'Piece not found'}</p>
        <Link to="/shop/" className={styles.back}>
          <Arrow back /> {locale === 'he' ? 'לכל התכשיטים' : 'All pieces'}
        </Link>
      </main>
    )
  }

  const category = CATEGORIES.find((c) => c.id === piece.category)
  const relatedPieces = pickRelated(pieces, piece)
  const recentSlugs = getRecentlyViewed(piece.slug)
  const recentPieces = recentSlugs
    .map((s) => pieces.find((p) => p.slug === s))
    .filter((p): p is Piece => p !== undefined)
    .slice(0, RELATED_COUNT)

  return (
    <main id="main" tabIndex={-1} className={styles.main}>
      <div className={styles.piece}>
        <div className={overlayVisible ? `${styles.galleryWrap} ${styles.galleryHidden}` : styles.galleryWrap}>
          <Gallery items={piece.gallery} firstImageRef={heroImgRef} />
        </div>
        <div ref={infoRef} className={styles.info}>
          <Link to={category ? categoryPath(category.id) : '/shop/'} className={styles.back}>
            <Arrow back /> {category ? category[locale] : locale === 'he' ? 'לכל התכשיטים' : 'All pieces'}
          </Link>
          <h1 className={styles.name}>{piece.name[locale]}</h1>
          <p className={styles.price}>{formatPrice(piece.price, locale)}</p>
          <div className={styles.details}>
            {piece.description[locale].trim() && <p className={styles.description}>{piece.description[locale]}</p>}
            <p className={styles.materials}>{piece.materials[locale]}</p>
            {piece.goldAvailable && piece.price !== undefined && (
              <p className={styles.priceNote}>
                {locale === 'he' ? 'המחיר לכסף בלבד. זהב בהזמנה, והמחיר נקבע לפי ההזמנה.' : 'Price is for silver only. Gold is made to order and priced per order.'}
              </p>
            )}
            {piece.category === 'rings' && <RingSizer piece={piece} />}
          </div>
        </div>
      </div>
      <PieceRow title={locale === 'he' ? 'תכשיטים דומים' : 'Similar jewels'} pieces={relatedPieces} />
      <PieceRow title={locale === 'he' ? 'נצפו לאחרונה' : 'Previously viewed'} pieces={recentPieces} />
      <PieceContactBar piece={piece} />
    </main>
  )
}
