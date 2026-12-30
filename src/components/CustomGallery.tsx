import { useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import { useCustomGallery } from '../data/useCustomGallery'
import { useFrameReveal } from '../hooks/useFrameReveal'
import { Lightbox } from './Lightbox'
import styles from './CustomGallery.module.css'

/** People with the pieces we made for them (managed in /admin/custom), as an
 *  uneven wall. Hidden until there is at least one photo. */
export function CustomGallery() {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const photos = useCustomGallery()
  const ref = useFrameReveal<HTMLElement>([photos.length])
  const [open, setOpen] = useState<number | null>(null)

  if (photos.length === 0) return null
  const current = open === null ? null : photos[open]

  return (
    <section ref={ref} className={styles.section} aria-label={he ? 'תכשיטים שהכנו' : 'Pieces we made'}>
      <ul className={styles.grid}>
        {photos.map((p, i) => {
          const caption = he ? p.caption.he : p.caption.en
          return (
            <li key={p.id}>
              <button type="button" className={styles.photo} data-frame onClick={() => setOpen(i)} aria-label={caption || (he ? 'פתיחת תמונה' : 'Open photo')}>
                <img src={p.large} alt={caption} loading="lazy" decoding="async" />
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
