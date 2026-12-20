import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'

const SPEED = 18 // px per second: a drift, not a ticker
const RESUME_MS = 2000
const DRAG_THRESHOLD = 6

/** An endless, slowly drifting horizontal row. The caller renders `copies`
 *  repeats of its items; scrolling stays native (swipe, trackpad), and the
 *  position is moved by one whole repeat, invisibly, to stay near the middle.
 *  Touching, hovering or focusing the row holds it still. */
export function useLoopingRow(ref: RefObject<HTMLElement | null>, count: number, direction: 1 | -1) {
  const [copies, setCopies] = useState(5)
  const setWidth = useRef(0)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const first = el.children[0] as HTMLElement | undefined
      const repeat = el.children[count] as HTMLElement | undefined
      if (!first || !repeat) return
      const width = repeat.offsetLeft - first.offsetLeft
      // Short rows on wide screens need more repeats to never show an end.
      setCopies(Math.max(5, 2 * Math.ceil(el.clientWidth / width) + 3))
      if (width !== setWidth.current) {
        setWidth.current = width
        el.scrollLeft = width * 2
      }
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [ref, count])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let last = 0
    let position = el.scrollLeft
    let written = el.scrollLeft
    let heldUntil = 0
    let holding = false
    let visible = false

    /** Jump by whole repeats back into the middle one. */
    const recentre = () => {
      const width = setWidth.current
      if (!width) return
      const next = width * 2 + ((el.scrollLeft % width) + width) % width
      // Touch `position` only on a real jump: it holds the sub-pixel progress
      // that scrollLeft rounds away.
      if (Math.abs(next - el.scrollLeft) <= 1) return
      el.scrollLeft = next
      position = written = el.scrollLeft
    }

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (time - last) / 1000)
      last = time
      // Moved by someone else (swipe, momentum, trackpad): wait for it to stop.
      if (Math.abs(el.scrollLeft - written) > 2) {
        heldUntil = time + RESUME_MS
        position = written = el.scrollLeft
        const width = setWidth.current
        if (position < width * 0.5 || position > width * 3.5) recentre()
        return
      }
      if (holding || time < heldUntil) return
      recentre()
      if (still) return
      position += SPEED * direction * dt
      el.scrollLeft = position
      written = el.scrollLeft
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return
      visible = entry.isIntersecting
      if (visible) {
        last = performance.now()
        position = written = el.scrollLeft
        frame = requestAnimationFrame(tick)
      } else cancelAnimationFrame(frame)
    })
    observer.observe(el)

    const hold = () => {
      holding = true
    }
    const release = () => {
      holding = false
      heldUntil = performance.now() + RESUME_MS
    }

    // Mouse users drag; touch gets native swipe.
    let drag: { x: number; left: number; moved: boolean } | null = null
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      drag = { x: e.clientX, left: el.scrollLeft, moved: false }
    }
    const onMove = (e: PointerEvent) => {
      if (!drag) return
      const delta = e.clientX - drag.x
      if (Math.abs(delta) > DRAG_THRESHOLD) drag.moved = true
      el.scrollLeft = drag.left - delta
    }
    const onUp = () => {
      if (drag?.moved) {
        // The click that ends a drag must not open a piece.
        const swallow = (ev: Event) => {
          ev.preventDefault()
          ev.stopPropagation()
        }
        el.addEventListener('click', swallow, { capture: true, once: true })
        window.setTimeout(() => el.removeEventListener('click', swallow, { capture: true }), 0)
      }
      drag = null
    }

    // Real mice only: phones fake mouseenter after a tap and never "leave".
    const hover = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hold()
    }
    const unhover = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') release()
    }
    el.addEventListener('pointerenter', hover)
    el.addEventListener('pointerleave', unhover)

    const events: [string, () => void][] = [
      ['touchstart', hold],
      ['touchend', release],
      ['touchcancel', release],
      ['focusin', hold],
      ['focusout', release],
    ]
    events.forEach(([name, fn]) => el.addEventListener(name, fn, { passive: true }))
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      events.forEach(([name, fn]) => el.removeEventListener(name, fn))
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointerenter', hover)
      el.removeEventListener('pointerleave', unhover)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [ref, direction])

  return copies
}
