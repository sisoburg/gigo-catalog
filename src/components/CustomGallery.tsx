import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { useCustomGallery } from '../data/useCustomGallery'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { Lightbox } from './Lightbox'
import styles from './CustomGallery.module.css'

/** Home page "Custom" section: a few words on made-to-order jewelry and a
 *  gallery of people with the pieces we made for them. Hidden until there is
 *  at least one photo (managed in /admin/custom). */
export function CustomGallery() {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const photos = useCustomGallery()
  const ref = useScrollReveal<HTMLDivElement>()
  const [open, setOpen] = useState<number | null>(null)

  if (photos.length === 0) return null
  const current = open === null ? null : photos[open]

  return (
    <section id="custom" className={styles.section}>
      <div ref={ref} className={styles.intro}>
        <h2 className={styles.eyebrow}>{he ? 'התאמה אישית' : 'Custom'}</h2>
        <p className={styles.lead}>{he ? 'תכשיט שאנחנו מכינים במיוחד בשבילך.' : 'A piece we make especially for you.'}</p>
        <p className={styles.more}>
          {he
            ? 'אותיות, ציור של ילד, תאריך. תנו לנו רעיון ואנחנו נכין טבעת, צמיד או תליון שהוא רק שלכם.'
            : "Letters, a child's drawing, a date. Give us an idea and we'll make a ring, bracelet or pendant that is yours alone."}
        </p>
        <Link to="/custom/" className={styles.cue}>
          {he ? 'איך זה עובד ←' : 'See how it works →'}
        </Link>
      </div>

      <ul className={styles.grid}>
        {photos.map((p, i) => {
          const caption = he ? p.caption.he : p.caption.en
          return (
            <li key={p.id} className={styles.item}>
              <button type="button" className={styles.photo} onClick={() => setOpen(i)} aria-label={caption || (he ? 'פתיחת תמונה' : 'Open photo')}>
                <img src={p.thumb} alt={caption} loading="lazy" decoding="async" />
              </button>
              {caption && <p className={styles.caption}>{caption}</p>}
            </li>
          )
        })}
      </ul>

      {current && <Lightbox src={current.large} alt={he ? current.caption.he : current.caption.en} onClose={() => setOpen(null)} />}
    </section>
  )
}
