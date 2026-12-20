import { useRef, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import type { Piece } from '../data/types'
import { useLanguage } from '../i18n/LanguageContext'
import { useLoopingRow } from '../hooks/useLoopingRow'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { CATEGORIES } from '../lib/categories'
import { setPendingTransition } from '../transitionStore'
import { formatPrice } from '../lib/formatPrice'
import styles from './PieceRows.module.css'

/** The collection as one endless, slowly drifting row per category, each the
 *  opposite way to its neighbour. The order inside a row is the one set in
 *  /admin. */
export function PieceRows({ pieces }: { pieces: Piece[] }) {
  const groups = [
    ...CATEGORIES.map((c) => ({ ...c, id: c.id as string, items: pieces.filter((p) => p.category === c.id) })),
    // A new piece with no category yet must still show.
    { id: 'other', en: 'More', he: 'עוד', items: pieces.filter((p) => !p.category) },
  ]

  return (
    <>
      {groups
        .filter((g) => g.items.length > 0)
        .map((g, i) => (
          <Row key={g.id} title={g} items={g.items} direction={i % 2 === 0 ? 1 : -1} />
        ))}
    </>
  )
}

function Row({ title, items, direction }: { title: { en: string; he: string }; items: Piece[]; direction: 1 | -1 }) {
  const { locale } = useLanguage()
  const ref = useScrollReveal<HTMLDivElement>()
  const rowRef = useRef<HTMLUListElement>(null)
  const copies = useLoopingRow(rowRef, items.length, direction)

  // Lets the piece page grow its hero photo out of this tile.
  const rememberPhoto = (piece: Piece) => (e: MouseEvent<HTMLAnchorElement>) => {
    const img = e.currentTarget.querySelector('img')
    if (img) setPendingTransition({ slug: piece.slug, rect: img.getBoundingClientRect(), src: piece.cover.large })
  }

  return (
    <div ref={ref} className={styles.group}>
      <h3 className={styles.heading}>
        {title[locale]} <span className={styles.count}>({items.length})</span>
      </h3>
      <ul ref={rowRef} className={styles.row}>
        {Array.from({ length: copies }, (_, copy) =>
          items.map((piece) => (
            // Only one repeat is announced and tabbable.
            <li key={`${copy}-${piece.slug}`} className={styles.item} aria-hidden={copy === 2 ? undefined : true}>
              <Link
                to={`/piece/${piece.slug}/`}
                className={styles.tile}
                onClick={rememberPhoto(piece)}
                tabIndex={copy === 2 ? undefined : -1}
                draggable={false}
              >
                <img src={piece.cover.medium} alt={piece.cover.alt[locale]} loading="lazy" draggable={false} />
                <span className={styles.name}>{piece.name[locale]}</span>
                <span className={styles.price}>
                  {formatPrice(piece.price, locale)}
                  {piece.goldAvailable && piece.price !== undefined && (locale === 'he' ? ' · כסף' : ' · silver')}
                </span>
              </Link>
            </li>
          )),
        )}
      </ul>
    </div>
  )
}
