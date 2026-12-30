import type { Piece } from '../data/types'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { PieceCard } from './PieceCard'
import styles from './PieceRow.module.css'

interface PieceRowProps {
  title: string
  pieces: Piece[]
}

export function PieceRow({ title, pieces }: PieceRowProps) {
  const ref = useScrollReveal<HTMLDivElement>()
  if (pieces.length === 0) return null

  return (
    <section ref={ref} className={styles.section}>
      <h2 className={styles.heading}>{title}</h2>
      <ul className={styles.row}>
        {pieces.map((piece) => (
          <li key={piece.slug}>
            <PieceCard piece={piece} />
          </li>
        ))}
      </ul>
    </section>
  )
}
