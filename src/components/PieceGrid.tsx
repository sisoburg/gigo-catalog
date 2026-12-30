import type { Piece } from '../data/types'
import { PieceCard } from './PieceCard'
import styles from './PieceGrid.module.css'

/** The uneven wall of pieces: frames of different sizes standing on a shared
 *  floor line, with gaps left open on purpose. Order is the one set in /admin. */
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
