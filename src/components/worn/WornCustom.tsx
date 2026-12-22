import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../i18n/LanguageContext'
import { useScrollReveal } from '../../hooks/useScrollReveal'
import styles from './WornCustom.module.css'

// Drop transparent .png cut-outs into src/assets/custom-dial/ and they replace the placeholders.
const cutouts = import.meta.glob('../../assets/custom-dial/*.png', { eager: true, import: 'default' }) as Record<string, string>
// 3D models (from the STL files) win over flat PNGs, which win over placeholders.
const MODEL_COUNT = Object.keys(import.meta.glob('../../assets/custom-dial/models/*.glb')).length
const JewelDial3D = lazy(() => import('./JewelDial3D'))

const CUTOUT_URLS = Object.entries(cutouts)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, url]) => url)

// Enough slots that the visible arc always holds a few pieces; real photos repeat to fill them.
const SLOT_COUNT = 10

/** Home page teaser for the customising page (/custom/): a slowly spinning
 *  dial of made-to-order pieces, and a few words on what "custom" means. */
export function WornCustom() {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const ref = useScrollReveal<HTMLDivElement>()
  const count = SLOT_COUNT

  return (
    <section className={styles.section}>
      <div className={styles.frame} aria-hidden="true">
        <div className={styles.dial}>
          <div className={styles.ring} data-ring />
          {MODEL_COUNT > 0 ? (
            <Suspense fallback={null}>
              <JewelDial3D />
            </Suspense>
          ) : (
          <div className={styles.orbit}>
            {Array.from({ length: count }, (_, i) => (
              <div key={i} className={styles.slot} style={{ '--a': `${(360 / count) * i}deg`, '--d': `${i * -1.1}s` } as React.CSSProperties}>
                <div className={styles.jewel}>
                  <div className={styles.float}>
                    {CUTOUT_URLS.length > 0 ? <img src={CUTOUT_URLS[i % CUTOUT_URLS.length]} alt="" /> : <Placeholder index={i} />}
                  </div>
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
      </div>
      <div ref={ref} className={styles.layout}>
        <div className={styles.text}>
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
      </div>
    </section>
  )
}

/** Stand-in shapes until the real transparent photos are added. */
function Placeholder({ index }: { index: number }) {
  const id = `g${index}`
  const shape = index % 3
  return (
    <svg viewBox="0 0 100 100" className={styles.placeholder}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f1ea" />
          <stop offset="0.5" stopColor="#b9b4a8" />
          <stop offset="1" stopColor="#8d887c" />
        </linearGradient>
      </defs>
      {shape === 0 && <circle cx="50" cy="50" r="30" fill="none" stroke={`url(#${id})`} strokeWidth="11" />}
      {shape === 1 && (
        <>
          <circle cx="50" cy="40" r="22" fill={`url(#${id})`} />
          <path d="M50 12 V4" stroke="#8d887c" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {shape === 2 && (
        <>
          <circle cx="50" cy="50" r="30" fill="none" stroke={`url(#${id})`} strokeWidth="9" />
          <circle cx="50" cy="20" r="9" fill="#ce3a2c" opacity="0.85" />
        </>
      )}
    </svg>
  )
}
