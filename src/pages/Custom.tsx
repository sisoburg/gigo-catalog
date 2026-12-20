import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { useCatalog } from '../data/CatalogContext'
import { whatsappHref } from '../lib/contact'
import { lizaPhoto } from '../lib/lizaPhoto'
import styles from './Custom.module.css'

// Drop bracelet.jpg or coin.jpg into src/assets/custom/ and it appears here.
const photos = import.meta.glob('../assets/custom/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' }) as Record<string, string>
const assetPhoto = (name: string) => Object.entries(photos).find(([path]) => path.includes(`/${name}.`))?.[1]

const STEPS = [
  { en: 'Send us your idea', he: 'שולחים לנו את הרעיון' },
  { en: 'We agree on the design and price', he: 'מסכמים יחד על העיצוב והמחיר' },
  { en: 'We make it', he: 'אנחנו מכינים אותו' },
]

export function Custom() {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const { pieces } = useCatalog()
  const liza = lizaPhoto(pieces)

  useEffect(() => {
    const previous = document.title
    document.title = 'Custom jewelry · תכשיטים בהתאמה אישית | GIGO'
    return () => {
      document.title = previous
    }
  }, [])

  const options = [
    {
      id: 'liza',
      show: true,
      photo: liza?.medium,
      alt: liza?.alt[locale] ?? '',
      title: he ? 'טבעת ליזה' : 'Liza ring',
      text: he ? 'בוחרים את האותיות או הציור שלכם.' : 'Choose your letters or a drawing.',
    },
    {
      // Hidden until there is a photo to show.
      id: 'bracelet',
      show: Boolean(assetPhoto('bracelet')),
      photo: assetPhoto('bracelet'),
      alt: he ? 'צמיד עם ציור' : 'Bracelet with a drawing',
      title: he ? 'צמיד עם ציור' : 'Drawing bracelet',
      text: he ? 'הציור שלכם על צמיד.' : 'Your drawing on a bracelet.',
    },
    {
      id: 'own',
      show: true,
      photo: assetPhoto('coin'),
      alt: he ? 'תליון מטבע בעיצוב אישי' : 'Custom coin pendant',
      title: he ? 'עיצוב אישי' : 'Your own design',
      text: he ? 'יש לכם רעיון משלכם? נעצב אותו יחד.' : "Have something of your own in mind? We'll design it together.",
    },
  ].filter((o) => o.show)

  return (
    <main id="main" tabIndex={-1} className={styles.main}>
      <Link to="/" className={styles.back}>
        {he ? '← חזרה לקולקציה' : '← Back to collection'}
      </Link>
      <h1 className={styles.title}>{he ? 'בהתאמה אישית' : 'Make it yours'}</h1>

      {options.map((o) => (
        <section key={o.id} className={styles.option}>
          {o.photo && <img src={o.photo} alt={o.alt} className={styles.photo} />}
          <h2 className={styles.name}>{o.title}</h2>
          <p className={styles.text}>{o.text}</p>
        </section>
      ))}

      <ol className={styles.steps}>
        {STEPS.map((step, i) => (
          <li key={step.en}>
            <span className={styles.number}>{i + 1}</span>
            {step[locale]}
          </li>
        ))}
      </ol>

      <a
        className={styles.button}
        href={whatsappHref(locale, he ? 'היי! אשמח לתכשיט בהתאמה אישית: ' : "Hi! I'd like a custom piece: ")}
        target="_blank"
        rel="noopener noreferrer"
      >
        {he ? 'להתחיל בוואטסאפ' : 'Start on WhatsApp'}
      </a>
    </main>
  )
}
