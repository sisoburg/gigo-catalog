import { useEffect, useState } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'
import { MONOGRAMS, MONOGRAM_BOX } from './monograms'
import styles from './LetterPairs.module.css'

const HOLD_MS = 3200

/** Sample woven letters that change on their own. Tapping one keeps it. */
export function LetterPairs() {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % MONOGRAMS.length), HOLD_MS)
    return () => window.clearInterval(timer)
  }, [playing])

  return (
    <div className={styles.box}>
      <div className={styles.stage}>
        {/* The key restarts the animation on every change. */}
        <svg
          key={index}
          className={styles.mark}
          viewBox={MONOGRAM_BOX}
          role="img"
          aria-label={he ? 'אותיות עבריות שזורות' : 'Woven Hebrew letters'}
        >
          <path d={MONOGRAMS[index]} fillRule="evenodd" />
        </svg>
      </div>
      <div className={styles.chips} role="group" aria-label={he ? 'דוגמאות לאותיות שזורות' : 'Sample woven letters'} dir="rtl">
        {MONOGRAMS.map((d, i) => (
          <button
            key={i}
            type="button"
            className={styles.chip}
            aria-label={he ? `דוגמה ${i + 1}` : `Sample ${i + 1}`}
            aria-pressed={i === index}
            onClick={() => {
              setIndex(i)
              setPlaying(false)
            }}
          >
            <svg viewBox={MONOGRAM_BOX} aria-hidden="true">
              <path d={d} fillRule="evenodd" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  )
}
