import { useLayoutEffect, useRef } from 'react'
import type { PieceMedia } from '../../data/types'
import { useLanguage } from '../../i18n/LanguageContext'
import { useScrollReveal } from '../../hooks/useScrollReveal'
import { SectionTitle } from '../SectionTitle'
import styles from './WornLayers.module.css'

const MAX_ITEMS = 6

/** Photos of the pieces being worn: a row you swipe. Deliberately not tied to
 *  page scrolling, which didn't work well on phones. */
export function WornLayers({ items }: { items: PieceMedia[] }) {
  const { locale } = useLanguage()
  const ref = useScrollReveal<HTMLDivElement>()

  return (
    <section className={styles.section} aria-label={locale === 'he' ? 'יום-יום, עלינו' : 'Everyday, on us'}>
      <div ref={ref} className={styles.inner}>
        <SectionTitle en="Everyday, on us" he="יום-יום, עלינו" />
        <div className={styles.row} tabIndex={0}>
          {items.slice(0, MAX_ITEMS).map((media, i) => (
            <div key={i} className={styles.frame}>
              <Media media={media} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Media({ media }: { media: PieceMedia }) {
  const { locale } = useLanguage()
  // "medium" (about 900px wide) already covers these frames, which are at
  // most ~70% of the screen height; "large" tripled the section's download.
  if (media.kind === 'photo') return <img src={media.medium} alt={media.alt[locale]} loading="lazy" draggable={false} />
  return <LoopVideo media={media} />
}

function LoopVideo({ media }: { media: Extract<PieceMedia, { kind: 'video' }> }) {
  const ref = useRef<HTMLVideoElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? el.play().catch(() => {}) : el.pause()), { threshold: 0.4 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return <video ref={ref} src={media.src} poster={media.poster} muted loop playsInline preload="metadata" />
}
