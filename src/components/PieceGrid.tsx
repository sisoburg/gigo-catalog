import type { Piece } from '../data/types'
import { PieceCard } from './PieceCard'
import styles from './PieceGrid.module.css'

/** The uneven wall of pieces: photos of different sizes, hung at different
 *  heights. Order is the one set in /admin. */
export function PieceGrid({ pieces, eagerCount = 0 }: { pieces: Piece[]; eagerCount?: number }) {
  return (
    <ul className={styles.grid}>
      {pieces.map((piece, i) => (
        <li key={piece.slug}>
          <PieceCard piece={piece} eager={i < eagerCount} />
        </li>
      ))}
    </ul>
  )
}
