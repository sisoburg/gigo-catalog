import { Link } from 'react-router-dom'
import type { Piece } from '../../data/types'
import { useLanguage } from '../../i18n/LanguageContext'
import { useScrollReveal } from '../../hooks/useScrollReveal'
import { lizaPhoto } from '../../lib/lizaPhoto'
import styles from './WornCustom.module.css'

/** Home page teaser for the customising page (/custom/). */
export function WornCustom({ pieces }: { pieces: Piece[] }) {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const ref = useScrollReveal<HTMLDivElement>()
  const photo = lizaPhoto(pieces)

  return (
    <section className={styles.section}>
      <div ref={ref}>
        <Link to="/custom/" className={styles.teaser}>
          {photo && <img className={styles.photo} src={photo.medium} alt={photo.alt[locale]} />}
          <span className={styles.text}>
            <span className={styles.title}>{he ? 'הופכים אותו לשלכם' : 'Make it yours'}</span>
            <span className={styles.lead}>{he ? 'האותיות שלכם, הציור שלכם, הרעיון שלכם.' : 'Your letters, your drawing, your idea.'}</span>
            <span className={styles.cue}>{he ? 'איך זה עובד ←' : 'See how →'}</span>
          </span>
        </Link>
      </div>
    </section>
  )
}
