import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Arrow } from '../components/Arrow'
import { LoopVideo } from '../components/LoopVideo'
import { Mark } from '../components/Mark'
import { RevealFrame } from '../components/RevealFrame'
import { useLanguage } from '../i18n/LanguageContext'
import { useCatalog } from '../data/CatalogContext'
import { useCustomGallery } from '../data/useCustomGallery'
import { useFrameReveal } from '../hooks/useFrameReveal'
import { CATEGORIES, categoryPath } from '../lib/categories'
import { CATEGORY_ART, HOME_BOLD } from '../lib/artDirection'
import type { PhotoMedia } from '../data/types'
import customFallback from '../assets/custom/liza-violin.jpg'
import drawing from '../assets/custom/aryeh-drawing.jpg'
import noamPhoto from '../assets/about/noam.jpg'
import ayalaPhoto from '../assets/about/ayala.jpg'
import styles from './Home.module.css'

/** Almost no words: three sheets of paper, the g, a few bold photos, and a way
 *  into each category. Explanations live on the pages behind the links. */
export function Home() {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const { pieces, hero, loading, error } = useCatalog()
  const customPhotos = useCustomGallery()
  const ref = useFrameReveal<HTMLElement>([loading, customPhotos.length > 0])

  const photos = useMemo(() => {
    const byId = new Map<string, PhotoMedia>()
    for (const piece of pieces) for (const m of piece.gallery) if (m.kind === 'photo' && m.id) byId.set(m.id, m)
    return byId
  }, [pieces])

  const bold = photos.get(HOME_BOLD) ?? pieces[0]?.cover
  const categories = CATEGORIES.flatMap((c) => {
    const first = pieces.find((p) => p.category === c.id)
    if (!first) return []
    const art = CATEGORY_ART[c.id]
    return [{ ...c, cover: photos.get(art.cover) ?? first.cover, hover: photos.get(art.hover) ?? first.hover }]
  })
  const customPhoto = customPhotos[customPhotos.length - 1]?.large ?? customFallback

  return (
    <main id="main" ref={ref} tabIndex={-1} className={styles.main} aria-busy={loading}>
      <section className={styles.opening}>
        <div className={styles.papers} aria-hidden="true">
          <div className={styles.paperSage} />
          <div className={styles.paperBlue} />
        </div>
        <h1 className={styles.title}>{he ? 'GIGO גיגו תכשיטים' : 'GIGO Jewelry'}</h1>
        <Mark className={styles.mark} />
        {hero && (
          <Link to="/shop/" className={styles.hero} aria-label={he ? 'לכל התכשיטים' : 'All pieces'}>
            {hero.kind === 'video' ? <LoopVideo src={hero.src} poster={hero.poster} /> : <img src={hero.src} alt="" />}
          </Link>
        )}
        {bold && (
          <Link to="/shop/" className={styles.bold} aria-label={he ? 'לכל התכשיטים' : 'All pieces'} tabIndex={-1}>
            <img src={bold.medium} alt={bold.alt[locale]} />
          </Link>
        )}
      </section>

      <section id="collection" data-field="blush" className={styles.categories} aria-label={he ? 'קטגוריות' : 'Categories'}>
        {error && <p>{he ? 'שגיאה בטעינת הקולקציה. נסו לרענן.' : 'Something went wrong loading the collection. Try refreshing.'}</p>}
        {categories.map((c) => (
          <Link key={c.id} to={categoryPath(c.id)} className={`${styles.category} ${styles[c.id]}`} data-frame>
            <h2 className={styles.name}>
              {/* The arrow never wraps to a line of its own. */}
              {c[locale].split(' ').slice(0, -1).join(' ')}{' '}
              <span className={styles.lastWord}>
                {c[locale].split(' ').slice(-1)} <Arrow />
              </span>
            </h2>
            <RevealFrame cover={c.cover} hover={c.hover} size="large" className={styles.photo} />
          </Link>
        ))}
      </section>

      <section id="custom" data-field="sage" className={`sheet ${styles.custom}`}>
        <Link to="/custom/" className={styles.customLink}>
          <div className={styles.customLarge} data-frame>
            <img src={customPhoto} alt="" loading="lazy" />
          </div>
          <div className={styles.customSmall} data-frame>
            <img src={drawing} alt="" loading="lazy" />
          </div>
          <h2 className={styles.big}>
            {he ? 'בהתאמה אישית' : 'Custom'} <Arrow />
          </h2>
        </Link>
      </section>

      <section id="about" data-field="blush" className={`sheet sheetBack ${styles.about}`}>
        <Link to="/about/" className={styles.aboutLink}>
          <h2 className={styles.big}>
            {he ? 'אודות' : 'About'} <Arrow />
          </h2>
          <div className={styles.person} data-frame>
            <img src={ayalaPhoto} alt={he ? 'איילה' : 'Ayala'} width={800} height={1000} loading="lazy" />
          </div>
          <div className={styles.person} data-frame>
            <img src={noamPhoto} alt={he ? 'נועם' : 'Noam'} width={800} height={1000} loading="lazy" />
          </div>
        </Link>
      </section>
    </main>
  )
}
