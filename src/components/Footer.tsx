import { useLocation } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { useScrollReveal } from '../hooks/useScrollReveal'
import logoWhite from '../assets/brand/logo-white.png'
import noamPhoto from '../assets/about/noam.jpg'
import ayalaPhoto from '../assets/about/ayala.jpg'
import styles from './Footer.module.css'

import { WHATSAPP_NUMBERS, whatsappHref } from '../lib/contact'

export function Footer() {
  const { locale } = useLanguage()
  const ref = useScrollReveal<HTMLDivElement>()
  // A piece page should end on the piece, not on a full screen of bio: the
  // About story shows on the home page only.
  const onPiecePage = useLocation().pathname.startsWith('/piece/')

  return (
    <footer className={styles.footer}>
      <div ref={ref} className={styles.inner}>
        {!onPiecePage && (
        <div id="about" className={styles.about}>
          <span className={styles.eyebrow}>{locale === 'he' ? 'אודות' : 'About'}</span>

          <figure className={`${styles.person} ${styles.personNoam}`}>
            <img src={noamPhoto} alt={locale === 'he' ? 'נועם' : 'Noam'} width={800} height={1000} loading="lazy" />
            <figcaption>{locale === 'he' ? 'נועם' : 'Noam'}</figcaption>
          </figure>

          <div className={styles.textBlock}>
            {locale === 'he' ? (
              <>
                <h2 className={styles.heading}>GIGO התחיל מתכשיטי הסבתות שלנו.</h2>
                <p>תכשיטים ישנים, צורות שגדלנו עליהן, דברים שנשמרו ועברו מדור לדור — ומשם התחלנו ליצור משהו משלנו.</p>
                <p>
                  אנחנו נועם, אדריכל, ואיילה, צורפת. אנחנו מגיעים מעולמות שונים, והעבודה שלנו נוצרת איפשהו בחיבור ביניהם בין תכנון
                  במחשב לעבודה ביד, בין ישן לחדש.
                </p>
                <p>כל התכשיטים מיוצרים על ידינו כאן בארץ, מכסף 925, זהב ואבנים.</p>
                <p>אנחנו אוהבים חומרים שנשארים, ותכשיטים שאפשר לענוד שנים ובסוף אולי גם להעביר הלאה.</p>
              </>
            ) : (
              <>
                <h2 className={styles.heading}>GIGO began with our grandmothers&rsquo; jewelry.</h2>
                <p>Old pieces, familiar shapes, things made to last — kept, worn and passed on.</p>
                <p>
                  We&rsquo;re Noam, an architect, and Ayala, a jeweler and maker. Together we create somewhere between digital design
                  and working by hand, giving old references new forms.
                </p>
                <p>Made locally in Israel, using sterling silver, gold and natural stones — materials that age, live with you, and are made to stay.</p>
                <p>Pieces to wear now, keep forever, and maybe one day pass on.</p>
              </>
            )}
          </div>

          <figure className={`${styles.person} ${styles.personAyala}`}>
            <img src={ayalaPhoto} alt={locale === 'he' ? 'איילה' : 'Ayala'} width={800} height={1000} loading="lazy" />
            <figcaption>{locale === 'he' ? 'איילה' : 'Ayala'}</figcaption>
          </figure>
        </div>
        )}

        <div className={styles.contact}>
          <span className={styles.eyebrow}>{locale === 'he' ? 'יצירת קשר' : 'Contact'}</span>
          <p className={styles.dm}>{locale === 'he' ? 'להזמנות, פרטים ושאלות — דברו איתנו בפרטי' : 'DM for pieces, orders & inquiries'}</p>

          <div className={styles.links}>
            <a
              className={styles.instagram}
              href="https://www.instagram.com/gigo_jewelry/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.3" />
                <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.3" />
                <circle cx="17.3" cy="6.7" r="1" fill="currentColor" />
              </svg>
              <span>@gigo_jewelry</span>
            </a>

            <a className={styles.whatsapp} href={whatsappHref(WHATSAPP_NUMBERS.noam, locale)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon />
              <span>{locale === 'he' ? 'וואטסאפ — נועם' : 'WhatsApp — Noam'}</span>
            </a>

            <a className={styles.whatsapp} href={whatsappHref(WHATSAPP_NUMBERS.ayala, locale)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon />
              <span>{locale === 'he' ? 'וואטסאפ — איילה' : 'WhatsApp — Ayala'}</span>
            </a>
          </div>
        </div>

      </div>

      {/* The brand's red moment: the same red-field "g" as the link preview. */}
      <div className={styles.band}>
        <img className={styles.bandLogo} src={logoWhite} alt="GIGO" width={859} height={1225} loading="lazy" />
        <a className={styles.bandHandle} href="https://www.instagram.com/gigo_jewelry/" target="_blank" rel="noopener noreferrer">
          @GIGO_JEWELRY
        </a>
        <p className={styles.copyright}>&copy; {new Date().getFullYear()} GIGO</p>
      </div>
    </footer>
  )
}

function WhatsAppIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3a9 9 0 0 0-7.78 13.5L3 21l4.65-1.2A9 9 0 1 0 12 3Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 8.8c.2-.5.4-.5.6-.5h.4c.15 0 .3 0 .45.35.15.4.5 1.3.55 1.4.05.1.08.2 0 .35-.08.15-.12.25-.25.38-.12.13-.25.3-.37.4-.12.1-.25.22-.1.47.15.25.65 1.05 1.4 1.7.95.85 1.75 1.1 2 1.25.25.15.4.12.55-.05.15-.17.6-.7.76-.95.17-.25.33-.2.55-.12.23.08 1.45.68 1.7.8.25.13.4.18.47.3.07.1.07.6-.13 1.2-.2.6-1.15 1.15-1.6 1.2-.4.05-.9.07-1.45-.1-.33-.1-.76-.25-1.3-.5-2.3-1-3.8-3.3-3.9-3.45-.1-.15-.9-1.2-.9-2.3 0-1.1.55-1.6.75-1.85Z"
        fill="currentColor"
      />
    </svg>
  )
}
