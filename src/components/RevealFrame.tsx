import { useEffect, useRef, useState } from 'react'
import type { PhotoMedia } from '../data/types'
import { useLanguage } from '../i18n/LanguageContext'
import styles from './RevealFrame.module.css'

interface RevealFrameProps {
  cover: PhotoMedia
  hover?: PhotoMedia
  /** Which stored size to load; "large" only for the biggest frames. */
  size?: 'medium' | 'large'
  eager?: boolean
  className?: string
}

/** A photo that turns into a second one: on hover (or keyboard focus) of the
 *  link around it. Touch screens have no hover, so there it dissolves once, when
 *  the photo is well in view, and only resets after it has left the screen: it
 *  never changes back and forth under the visitor's finger. */
export function RevealFrame({ cover, hover, size = 'medium', eager = false, className }: RevealFrameProps) {
  const { locale } = useLanguage()
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [shown, setShown] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || !hover) return
    // The second photo is only fetched once its frame is about to be seen.
    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setNear(true)
        nearObserver.disconnect()
      },
      { rootMargin: '150px 0px' },
    )
    nearObserver.observe(el)

    let touchObserver: IntersectionObserver | undefined
    if (window.matchMedia('(hover: none)').matches) {
      touchObserver = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) setShown(false)
          // Tall photos may never fit whole, so "well in view" is most of the
          // photo or most of the screen.
          else if (entry.intersectionRatio >= 0.85 || entry.intersectionRect.height >= window.innerHeight * 0.6) setShown(true)
        },
        { threshold: [0, 0.25, 0.5, 0.7, 0.85, 1] },
      )
      touchObserver.observe(el)
    }
    return () => {
      nearObserver.disconnect()
      touchObserver?.disconnect()
    }
  }, [hover])

  return (
    <div ref={ref} className={[styles.frame, ready && styles.ready, shown && styles.on, className].filter(Boolean).join(' ')}>
      <img src={cover[size]} alt={cover.alt[locale]} loading={eager ? 'eager' : 'lazy'} draggable={false} />
      {hover && near && <img className={styles.second} src={hover[size]} alt="" draggable={false} onLoad={() => setReady(true)} />}
    </div>
  )
}
