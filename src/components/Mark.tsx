import type { CSSProperties } from 'react'
import logoMask from '../assets/brand/logo-mask.png'

const style = {
  aspectRatio: '859 / 1225',
  background: 'currentColor',
  mask: `url(${logoMask}) center / contain no-repeat`,
  WebkitMask: `url(${logoMask}) center / contain no-repeat`,
} satisfies CSSProperties

/** The GIGO "g", in the text colour of whatever it sits on. Size it by height. */
export function Mark({ className }: { className?: string }) {
  return <div className={className} style={style} aria-hidden="true" />
}
