import { useLocation } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { whatsappHref } from '../lib/contact'
import { Arrow } from './Arrow'
import { Mark } from './Mark'
import styles from './Footer.module.css'

export function Footer() {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const { pathname } = useLocation()
  // The custom page has its own single WhatsApp button.
  const onCustom = pathname.startsWith('/custom')

  return (
    <footer id="contact" data-field="blue" className={`sheet ${styles.footer}`}>
      <Mark className={styles.logo} />
      <div className={styles.links}>
        <a href="https://www.instagram.com/gigo_jewelry/" target="_blank" rel="noopener noreferrer">
          {he ? 'אינסטגרם' : 'Instagram'} <Arrow />
        </a>
        {!onCustom && (
          <a href={whatsappHref(locale)} target="_blank" rel="noopener noreferrer">
            {he ? 'וואטסאפ' : 'WhatsApp'} <Arrow />
          </a>
        )}
        <p className={styles.note}>{he ? 'להזמנות, פרטים ושאלות' : 'For pieces, orders and questions'}</p>
      </div>
      <p className={styles.copyright}>&copy; {new Date().getFullYear()} GIGO</p>
    </footer>
  )
}
