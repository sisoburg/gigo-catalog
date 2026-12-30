import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Arrow } from '../components/Arrow'
import { LoopVideo } from '../components/LoopVideo'
import { RevealFrame } from '../components/RevealFrame'
import { Wordmark } from '../components/Wordmark'
import { useLanguage } from '../i18n/LanguageContext'
import { useCatalog } from '../data/CatalogContext'
import { useCustomGallery } from '../data/useCustomGallery'
import { useFrameReveal } from '../hooks/useFrameReveal'
import { CATEGORIES, categoryPath } from '../lib/categories'
import { CATEGORY_ART, HOME_LEAD } from '../lib/artDirection'
import type { PhotoMedia } from '../data/types'
import customFallback from '../assets/custom/liza-violin.jpg'
import drawing from '../assets/custom/aryeh-drawing.jpg'
import noamPhoto from '../assets/about/noam.jpg'
import ayalaPhoto from '../assets/about/ayala.jpg'
import styles from './Home.module.css'

/** Almost no words: the wordmark, a few bold photos, and a way into each
 *  category. Explanations live on the pages behind the arrows. */
export function Home() {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const { pieces, hero, categoryCovers, loading, error } = useCatalog()
  const customPhotos = useCustomGallery()
  const ref = useFrameReveal<HTMLElement>([loading, customPhotos.length > 0])

  const photos = useMemo(() => {
    const byId = new Map<string, PhotoMedia>()
    for (const piece of pieces) for (const m of piece.gallery) if (m.kind === 'photo' && m.id) byId.set(m.id, m)
    return byId
  }, [pieces])

  const lead = photos.get(HOME_LEAD) ?? pieces[0]?.cover
  const categories = CATEGORIES.flatMap((c) => {
    const first = pieces.find((p) => p.category === c.id)
    if (!first) return []
    const art = CATEGORY_ART[c.id]
    const cover = photos.get(categoryCovers[c.id] ?? '') ?? photos.get(art.cover) ?? first.hover ?? first.cover
    // The photo behind it must be a different one.
    const hover = [photos.get(art.hover), photos.get(art.cover), first.cover, first.hover].find((p) => p && p.id !== cover.id)
    return [{ ...c, cover, hover }]
  })
  const customPhoto = customPhotos[customPhotos.length - 1]?.large ?? customFallback

  return (
    <main id="main" ref={ref} tabIndex={-1} className={styles.main} aria-busy={loading}>
      <h1 className={styles.wordmark}>
        <Wordmark title={he ? 'GIGO גיגו תכשיטים' : 'GIGO Jewelry'} />
      </h1>

      {error && <p className={styles.state}>{he ? 'שגיאה בטעינת הקולקציה. נסו לרענן.' : 'Something went wrong loading the collection. Try refreshing.'}</p>}

      {!loading && !error && (
        <>
          <section className={styles.opening} aria-label={he ? 'תכשיטים' : 'Shop'}>
            {lead && (
              <Link to="/shop/" className={styles.lead}>
                <div className={styles.frame} data-frame>
                  <img src={lead.large} alt={lead.alt[locale]} fetchPriority="high" />
                </div>
                <span className={styles.label}>
                  {he ? 'לכל התכשיטים' : 'Shop all'}
                  {'\u00a0'}
                  <Arrow />
                </span>
              </Link>
            )}
            {hero && (
              <div className={`${styles.frame} ${styles.side}`} data-frame>
                {hero.kind === 'video' ? <LoopVideo src={hero.src} poster={hero.poster} /> : <img src={hero.src} alt="" />}
              </div>
            )}
          </section>

          <section id="collection" className={styles.categories} aria-label={he ? 'קטגוריות' : 'Categories'}>
            {categories.map((c) => (
              <Link key={c.id} to={categoryPath(c.id)} className={`${styles.category} ${styles[c.id]}`}>
                <div data-frame>
                  <RevealFrame cover={c.cover} hover={c.hover} size={c.id === 'rings' || c.id === 'earrings' ? 'large' : 'medium'} className={styles.categoryFrame} />
                </div>
                <h2 className={styles.label}>
                  {c[locale]}
                  {'\u00a0'}
                  <Arrow />
                </h2>
              </Link>
            ))}
          </section>
        </>
      )}

      <section id="custom" className={styles.custom}>
        <Link to="/custom/" className={styles.customLink}>
          <h2 className={styles.big}>
            {he ? 'בהתאמה אישית' : 'Custom'} <Arrow />
          </h2>
          <div className={`${styles.frame} ${styles.customSmall}`} data-frame>
            <img src={drawing} alt="" loading="lazy" />
          </div>
          <div className={`${styles.frame} ${styles.customLarge}`} data-frame>
            <img src={customPhoto} alt="" loading="lazy" />
          </div>
        </Link>
      </section>

      <section id="about" className={styles.about}>
        <Link to="/about/" className={styles.aboutLink}>
          <h2 className={styles.big}>
            {he ? 'אודות' : 'About'} <Arrow />
          </h2>
          <div className={`${styles.frame} ${styles.person}`} data-frame>
            <img src={ayalaPhoto} alt={he ? 'איילה' : 'Ayala'} width={800} height={1000} loading="lazy" />
          </div>
          <div className={`${styles.frame} ${styles.person}`} data-frame>
            <img src={noamPhoto} alt={he ? 'נועם' : 'Noam'} width={800} height={1000} loading="lazy" />
          </div>
        </Link>
      </section>
    </main>
  )
}
