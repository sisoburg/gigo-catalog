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

/** A thin-lined photo that turns into a second one: on hover (or keyboard
 *  focus) of the link around it, and on touch screens, which have no hover,
 *  while it passes through the middle of the screen. */
export function RevealFrame({ cover, hover, size = 'medium', eager = false, className }: RevealFrameProps) {
  const { locale } = useLanguage()
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [centered, setCentered] = useState(false)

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

    let centerObserver: IntersectionObserver | undefined
    if (window.matchMedia('(hover: none)').matches) {
      centerObserver = new IntersectionObserver(([entry]) => setCentered(entry.isIntersecting), { rootMargin: '-42% 0px -42% 0px' })
      centerObserver.observe(el)
    }
    return () => {
      nearObserver.disconnect()
      centerObserver?.disconnect()
    }
  }, [hover])

  return (
    <div ref={ref} className={[styles.frame, centered && styles.on, className].filter(Boolean).join(' ')}>
      <img src={cover[size]} alt={cover.alt[locale]} loading={eager ? 'eager' : 'lazy'} draggable={false} />
      {hover && near && <img className={styles.second} src={hover[size]} alt="" draggable={false} />}
    </div>
  )
}
