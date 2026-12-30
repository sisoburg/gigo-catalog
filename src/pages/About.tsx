import { useEffect } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { useFilmstripItems } from '../data/useFilmstripItems'
import { WORN_MAX_SHOWN } from '../data/wornLimit'
import { useFrameReveal } from '../hooks/useFrameReveal'
import { LoopVideo } from '../components/LoopVideo'
import noamPhoto from '../assets/about/noam.jpg'
import ayalaPhoto from '../assets/about/ayala.jpg'
import styles from './About.module.css'

/** Who makes GIGO, and the "behind the scenes" photos managed in /admin/worn. */
export function About() {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const { items } = useFilmstripItems()
  const ref = useFrameReveal<HTMLElement>([items?.length])

  useEffect(() => {
    const previous = document.title
    document.title = 'About · אודות | GIGO Jewelry גיגו תכשיטים'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <main id="main" ref={ref} tabIndex={-1} className={styles.main}>
      <h1 className={styles.title}>{he ? 'GIGO התחיל מתכשיטי הסבתות שלנו' : <>GIGO began with our grandmothers&rsquo; jewelry</>}</h1>

      <div className={styles.story}>
        <figure className={styles.ayala}>
          <div className={styles.frame} data-frame>
            <img src={ayalaPhoto} alt={he ? 'איילה' : 'Ayala'} width={800} height={1000} />
          </div>
          <figcaption>{he ? 'איילה' : 'Ayala'}</figcaption>
        </figure>
        <div className={styles.text}>
          {he ? (
            <>
              <p>תכשיטים ישנים, צורות שגדלנו עליהן, דברים שנשמרו ועברו מדור לדור — ומשם התחלנו ליצור משהו משלנו.</p>
              <p>אנחנו נועם, אדריכל, ואיילה, צורפת. אנחנו מגיעים מעולמות שונים, והעבודה שלנו נוצרת איפשהו בחיבור ביניהם בין תכנון במחשב לעבודה ביד, בין ישן לחדש.</p>
              <p>כל התכשיטים מיוצרים על ידינו כאן בארץ, מכסף 925, זהב ואבנים.</p>
              <p>אנחנו אוהבים חומרים שנשארים, ותכשיטים שאפשר לענוד שנים ובסוף אולי גם להעביר הלאה.</p>
            </>
          ) : (
            <>
              <p>Old pieces, familiar shapes, things made to last — kept, worn and passed on.</p>
              <p>We&rsquo;re Noam, an architect, and Ayala, a jeweler and maker. Together we create somewhere between digital design and working by hand, giving old references new forms.</p>
              <p>Made locally in Israel, using sterling silver, gold and natural stones — materials that age, live with you, and are made to stay.</p>
              <p>Pieces to wear now, keep forever, and maybe one day pass on.</p>
            </>
          )}
        </div>
        <figure className={styles.noam}>
          <div className={styles.frame} data-frame>
            <img src={noamPhoto} alt={he ? 'נועם' : 'Noam'} width={800} height={1000} />
          </div>
          <figcaption>{he ? 'נועם' : 'Noam'}</figcaption>
        </figure>
      </div>

      {items && items.length > 0 && (
        <section aria-labelledby="scenes">
          <h2 id="scenes" className={styles.subtitle}>
            {he ? 'מאחורי הקלעים' : 'Behind the scenes'}
          </h2>
          <div className={styles.scenes}>
            {items.slice(0, WORN_MAX_SHOWN).map((m, i) => (
              <div key={i} className={styles.frame} data-frame>
                {m.kind === 'photo' ? <img src={m.medium} alt={m.alt[locale]} loading="lazy" /> : <LoopVideo src={m.src} poster={m.poster} />}
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
