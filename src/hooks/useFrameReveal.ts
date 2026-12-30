import { useLayoutEffect, useRef, type DependencyList } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/** Photos marked data-frame inside the returned ref settle into place, once, as they
 *  scroll in. Re-run (via deps) when more frames appear. */
export function useFrameReveal<T extends HTMLElement>(deps: DependencyList) {
  const ref = useRef<T | null>(null)
  useLayoutEffect(() => {
    const root = ref.current
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const fresh = gsap.utils.toArray<HTMLElement>('[data-frame]:not([data-seen])', root)
    if (fresh.length === 0) return
    const ctx = gsap.context(() => {
      gsap.set(fresh, { opacity: 0, y: 36, rotate: (i: number) => (i % 2 ? 1.2 : -1.2) })
      ScrollTrigger.batch(fresh, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => {
          for (const el of batch) (el as HTMLElement).dataset.seen = ''
          gsap.to(batch, { opacity: 1, y: 0, rotate: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, clearProps: 'opacity,transform' })
        },
      })
    }, root)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return ref
}
