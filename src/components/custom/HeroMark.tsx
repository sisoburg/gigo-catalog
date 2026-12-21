import { useEffect, useState } from 'react'
import { MONOGRAMS, MONOGRAM_BOX } from './monograms'
import styles from './HeroMark.module.css'

/** The page's signature: a woven monogram drawn as one line, then filled in. */
export function HeroMark() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % MONOGRAMS.length), 4800)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <svg key={index} className={styles.mark} viewBox={MONOGRAM_BOX} aria-hidden="true">
      <path d={MONOGRAMS[index]} pathLength={1} fillRule="evenodd" />
    </svg>
  )
}
