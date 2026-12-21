import { useCallback, useRef, useState } from 'react'
import { Lightbox } from '../Lightbox'
import styles from './ZoomImage.module.css'

/** A photo that opens full screen, with tap-to-zoom, when clicked. */
export function ZoomImage({ src, alt, width, height, className }: { src: string; alt: string; width: number; height: number; className: string }) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const close = useCallback(() => {
    setOpen(false)
    buttonRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <>
      <button ref={buttonRef} type="button" className={styles.button} onClick={() => setOpen(true)} aria-haspopup="dialog">
        <img src={src} alt={alt} width={width} height={height} loading="lazy" className={className} />
      </button>
      {/* Zoomed no further than twice the photo's own size, so it stays sharp. */}
      {open && <Lightbox src={src} alt={alt} onClose={close} maxZoomWidth={width * 2} seeThrough />}
    </>
  )
}
