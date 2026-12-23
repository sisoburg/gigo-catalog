import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { PieceMedia } from '../../data/types'
import { useLanguage } from '../../i18n/LanguageContext'
import { useScrollReveal } from '../../hooks/useScrollReveal'
import { SectionTitle } from '../SectionTitle'
import styles from './WornLayers.module.css'

import { WORN_MAX_SHOWN as MAX_ITEMS } from '../../data/wornLimit'

gsap.registerPlugin(ScrollTrigger)

/** Photos from behind the scenes: an uneven collage whose tiles wipe open and
 *  settle as they scroll into view. Not tied to scroll position afterwards. */
export function WornLayers({ items }: { items: PieceMedia[] }) {
  const { locale } = useLanguage()
  const ref = useScrollReveal<HTMLDivElement>()
  const gridRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const grid = gridRef.current
    if (!grid || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      const frames = gsap.utils.toArray<HTMLElement>(':scope > div', grid)
      gsap.set(frames, { clipPath: 'inset(100% 0% 0% 0%)' })
      gsap.set(grid.querySelectorAll('img, video'), { scale: 1.3 })
      ScrollTrigger.batch(frames, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power3.out', stagger: 0.12 })
          gsap.to(batch.flatMap((f) => Array.from(f.querySelectorAll('img, video'))), { scale: 1, duration: 1.4, ease: 'power3.out', stagger: 0.12 })
        },
      })
    }, grid)
    return () => ctx.revert()
  }, [items])

  return (
    <section className={styles.section} aria-label={locale === 'he' ? 'מאחורי הקלעים' : 'Behind the scenes'}>
      <div ref={ref} className={styles.inner}>
        <SectionTitle en="Behind the scenes" he="מאחורי הקלעים" />
        <div ref={gridRef} className={styles.grid}>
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
  // No src until the tile is nearly on screen. preload="metadata" isn't enough:
  // iOS Safari downloads the whole file anyway, for every visitor.
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setNear(true)
        observer.disconnect()
      },
      { rootMargin: '200px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const el = ref.current
    if (!el || !near) return
    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? el.play().catch(() => {}) : el.pause()), { threshold: 0.4 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [near])
  return <video ref={ref} src={near ? media.src : undefined} poster={media.poster} muted loop playsInline preload="metadata" />
}
