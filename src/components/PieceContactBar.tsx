import { useEffect } from 'react'
import type { Piece } from '../data/types'
import { useLanguage } from '../i18n/LanguageContext'
import { WHATSAPP_NUMBERS, whatsappHref } from '../lib/contact'
import { formatPrice } from '../lib/formatPrice'
import styles from './PieceContactBar.module.css'

/** Always-in-reach "ask about this piece" on a piece page. The WhatsApp
 *  message already names the piece and links to it, so whoever answers
 *  knows exactly what is being asked about. */
export function PieceContactBar({ piece }: { piece: Piece }) {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const name = piece.name[locale]
  const url = `${window.location.origin}/piece/${piece.slug}/`
  const message = he ? `היי! מתעניינ/ת ב${name}\n${url}` : `Hi! I'm interested in ${name}\n${url}`

  // Lets fixed elements (the back-to-top button) and the page's bottom
  // padding make room for the bar while it's on screen.
  useEffect(() => {
    document.body.classList.add('has-contact-bar')
    return () => document.body.classList.remove('has-contact-bar')
  }, [])

  return (
    <aside className={styles.bar} aria-label={he ? `שאלה על ${name}` : `Ask about ${name}`}>
      <p className={styles.label}>
        <span className={styles.name}>{name}</span>
        <span className={styles.price}>{formatPrice(piece.price, locale)}</span>
      </p>
      <div className={styles.buttons}>
        <a className={styles.button} href={whatsappHref(WHATSAPP_NUMBERS.noam, locale, message)} target="_blank" rel="noopener noreferrer">
          <WhatsAppGlyph />
          {he ? 'נועם' : 'Noam'}
        </a>
        <a className={styles.button} href={whatsappHref(WHATSAPP_NUMBERS.ayala, locale, message)} target="_blank" rel="noopener noreferrer">
          <WhatsAppGlyph />
          {he ? 'איילה' : 'Ayala'}
        </a>
      </div>
    </aside>
  )
}

function WhatsAppGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3a9 9 0 0 0-7.78 13.5L3 21l4.65-1.2A9 9 0 1 0 12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}
