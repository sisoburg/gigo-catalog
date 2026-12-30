import { useEffect, useRef, useState } from 'react'

/** A silent looping clip that plays only while it's on screen. */
export function LoopVideo({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  // No src until the frame is nearly on screen. preload="metadata" isn't enough:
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
    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? el.play().catch(() => {}) : el.pause()), { threshold: 0.3 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [near])
  return <video ref={ref} src={near ? src : undefined} poster={poster} muted loop playsInline preload="metadata" />
}
