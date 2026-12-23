/** Ring size maths. Everything is based on the inner diameter in mm. */

/** Short edge of any ISO/IEC 7810 ID-1 card (bank card, ID, loyalty card). */
export const CARD_SHORT_EDGE_MM = 53.98
export const CARD_LONG_EDGE_MM = 85.6

export const MIN_DIAMETER_MM = 14
export const MAX_DIAMETER_MM = 24

export interface RingSize {
  diameter: number
  circumference: number
  /** EU / ISO size = inner circumference in mm, rounded to a whole number. */
  eu: number
  /** US size, rounded to the nearest half. */
  us: number
}

export function sizeFromDiameter(diameter: number): RingSize {
  const circumference = Math.PI * diameter
  // US size 0 is 11.63 mm; each full size adds 0.8128 mm.
  const us = Math.round(((diameter - 11.63) / 0.8128) * 2) / 2
  return { diameter, circumference, eu: Math.round(circumference), us }
}

export const diameterFromCircumference = (circumference: number) => circumference / Math.PI

export interface ScreenEstimate {
  /** CSS pixels per millimetre for this device's screen. */
  pxPerMm: number
  /** True for phones, where the estimate is dependable; false for desktops. */
  reliable: boolean
  /** Short human label for what was recognised, e.g. "iPhone". */
  device: 'iphone' | 'android' | 'tablet' | 'desktop'
}

/** Browsers don't expose the phone model, but the screen's pixel size and
 *  density pin down the physical size well enough:
 *  - iPhones: 2x screens (SE, 6-8, XR, 11) are 163 CSS px per inch; 3x
 *    screens (X onwards, Plus, Pro, Max) are 153.
 *  - Android: a CSS pixel is a density-independent pixel, 1/160 inch. */
export function estimateScreen(): ScreenEstimate {
  const ua = navigator.userAgent
  const dpr = window.devicePixelRatio || 1
  const touch = navigator.maxTouchPoints > 0
  const shortSide = Math.min(window.screen.width, window.screen.height)
  const perInch = (ppi: number, device: ScreenEstimate['device'], reliable: boolean): ScreenEstimate => ({
    pxPerMm: ppi / 25.4,
    reliable,
    device,
  })

  if (/iPhone|iPod/.test(ua)) return perInch(dpr >= 2.5 ? 153 : 163, 'iphone', true)
  // iPadOS reports itself as a Mac; touch points give it away.
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && touch)) return perInch(shortSide >= 744 ? 132 : 163, 'tablet', true)
  if (/Android/.test(ua)) return perInch(160, shortSide >= 600 ? 'tablet' : 'android', true)
  return perInch(96, 'desktop', false)
}
