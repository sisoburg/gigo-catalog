import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import type { Piece } from '../data/types'
import { useLanguage } from '../i18n/LanguageContext'
import { formatPrice } from '../lib/formatPrice'
import { setPendingTransition } from '../transitionStore'
import { RevealFrame } from './RevealFrame'
import styles from './PieceCard.module.css'

/** One piece: a simple photo, a bolder one on hover, name and price. */
export function PieceCard({ piece, eager }: { piece: Piece; eager?: boolean }) {
  const { locale } = useLanguage()

  // Lets the piece page grow its first photo out of this one.
  const rememberPhoto = (e: MouseEvent<HTMLAnchorElement>) => {
    const img = e.currentTarget.querySelector('img')
    if (img) setPendingTransition({ slug: piece.slug, rect: img.getBoundingClientRect(), src: piece.cover.large })
  }

  return (
    <Link to={`/piece/${piece.slug}/`} className={styles.card} onClick={rememberPhoto} draggable={false}>
      <RevealFrame cover={piece.cover} hover={piece.hover} eager={eager} />
      <h3 className={styles.name}>{piece.name[locale]}</h3>
      <p className={styles.price}>
        {formatPrice(piece.price, locale)}
        {piece.goldAvailable && piece.price !== undefined && (locale === 'he' ? ' · כסף' : ' · silver')}
      </p>
    </Link>
  )
}
