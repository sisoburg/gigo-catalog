import { useLayoutEffect, useRef } from 'react'
import type { PieceMedia } from '../../data/types'
import { useLanguage } from '../../i18n/LanguageContext'
import { SplitLabel } from '../SplitLabel'
import styles from './WornLayers.module.css'

const MAX_ITEMS = 15

/** Photos of the pieces being worn, in a plain swipe row. */
export function WornLayers({ items }: { items: PieceMedia[] }) {
  const { locale } = useLanguage()
  const he = locale === 'he'

  return (
    <section className={styles.section} aria-label={he ? 'יום-יום, עלינו' : 'Everyday, on us'}>
      <div className={styles.label}>
        <SplitLabel en="Everyday, on us" he="יום-יום, עלינו" />
      </div>
      <div className={styles.row} tabIndex={0}>
        {items.slice(0, MAX_ITEMS).map((media, i) => (
          <div key={i} className={styles.frame}>
            <Media media={media} />
          </div>
        ))}
      </div>
    </section>
  )
}

function Media({ media }: { media: PieceMedia }) {
  const { locale } = useLanguage()
  if (media.kind === 'photo') return <img src={media.medium} alt={media.alt[locale]} loading="lazy" draggable={false} />
  return <LoopVideo media={media} />
}

function LoopVideo({ media }: { media: Extract<PieceMedia, { kind: 'video' }> }) {
  const ref = useRef<HTMLVideoElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? el.play().catch(() => {}) : el.pause()), { threshold: 0.4 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return <video ref={ref} src={media.src} poster={media.poster} muted loop playsInline preload="metadata" />
}
