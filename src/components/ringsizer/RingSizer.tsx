import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from '../../i18n/LanguageContext'
import { whatsappHref } from '../../lib/contact'
import {
  CARD_LONG_EDGE_MM,
  MAX_DIAMETER_MM,
  MIN_DIAMETER_MM,
  diameterFromCircumference,
  estimateScreen,
  sizeFromDiameter,
} from '../../lib/ringSize'
import type { Piece } from '../../data/types'
import styles from './RingSizer.module.css'

const STORAGE_KEY = 'gigo-ring-sizer-px-per-mm'
const MIN_PX_PER_MM = 2.5
const MAX_PX_PER_MM = 5

function loadScale(fallback: number): number {
  try {
    const saved = Number(window.localStorage.getItem(STORAGE_KEY))
    if (saved >= MIN_PX_PER_MM && saved <= MAX_PX_PER_MM) return saved
  } catch {
    /* storage unavailable */
  }
  return Math.min(Math.max(fallback, MIN_PX_PER_MM), MAX_PX_PER_MM)
}

type Mode = 'screen' | 'measure'
type Unit = 'circumference' | 'diameter'

/** "Find your size" link + dialog for a ring's piece page. Two ways in:
 *  match a ring you own to a true-to-size circle on screen (after
 *  calibrating against a bank card), or type a measurement. */
export function RingSizer({ piece }: { piece: Piece }) {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)

  return (
    <>
      <button ref={triggerRef} type="button" className={styles.trigger} onClick={() => setOpen(true)}>
        <RingGlyph />
        {he ? 'מצאו את המידה שלכם' : 'Find your ring size'}
      </button>
      {open &&
        createPortal(
          <SizerDialog
            piece={piece}
            onClose={() => {
              setOpen(false)
              triggerRef.current?.focus()
            }}
          />,
          document.body,
        )}
    </>
  )
}

function SizerDialog({ piece, onClose }: { piece: Piece; onClose: () => void }) {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const [screen] = useState(estimateScreen)
  const [mode, setMode] = useState<Mode>('screen')
  // Phones are recognised; on a computer the user matches a bank card instead.
  const [calibrated, setCalibrated] = useState(() => (screen.reliable ? screen.pxPerMm : loadScale(screen.pxPerMm)))
  const scale = calibrated
  const [diameter, setDiameter] = useState(17)
  const [unit, setUnit] = useState<Unit>('circumference')
  const [typed, setTyped] = useState('')

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const updateScale = (value: number) => {
    setCalibrated(value)
    try {
      window.localStorage.setItem(STORAGE_KEY, String(value))
    } catch {
      /* storage unavailable */
    }
  }

  const typedNumber = Number(typed.replace(',', '.'))
  const typedDiameter = unit === 'diameter' ? typedNumber : diameterFromCircumference(typedNumber)
  const typedValid = typedDiameter >= MIN_DIAMETER_MM - 2 && typedDiameter <= MAX_DIAMETER_MM + 2
  const result = mode === 'screen' ? sizeFromDiameter(diameter) : typedValid ? sizeFromDiameter(typedDiameter) : null

  const name = piece.name[locale]
  const url = `${window.location.origin}/piece/${piece.slug}/`
  const message = result
    ? he
      ? `היי! מתעניינ/ת ב${name}\nהמידה שלי: ${result.eu} (EU) / ${result.us} (US)\nקוטר פנימי: ${result.diameter.toFixed(1)} מ״מ\n${url}`
      : `Hi! I'm interested in ${name}\nMy ring size: ${result.eu} (EU) / ${result.us} (US)\nInner diameter: ${result.diameter.toFixed(1)} mm\n${url}`
    : ''

  return (
    <div className={styles.backdrop} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <button ref={closeRef} type="button" className={styles.close} onClick={onClose} aria-label={he ? 'סגירה' : 'Close'}>
          ×
        </button>
        <h2 id={titleId} className={styles.title}>
          {he ? 'מדריך מידות טבעת' : 'Ring size guide'}
        </h2>

        <div className={styles.tabs} role="tablist">
          <button type="button" role="tab" aria-selected={mode === 'screen'} className={styles.tab} onClick={() => setMode('screen')}>
            {he ? 'התאמה על המסך' : 'Match on screen'}
          </button>
          <button type="button" role="tab" aria-selected={mode === 'measure'} className={styles.tab} onClick={() => setMode('measure')}>
            {he ? 'הקלדת מדידה' : 'Enter a measurement'}
          </button>
        </div>

        <div className={styles.body}>
        <div className={styles.left}>
        {mode === 'screen' ? (
          <>
            {!screen.reliable && (
              <>
                <p className={styles.tip}>
                  {he
                    ? 'מדידה בנייד מדויקת יותר: המסך מזוהה אוטומטית ואין צורך בכיול. פתחו את הדף בטלפון, או כיילו את מסך המחשב בשני השלבים הבאים.'
                    : 'Measuring on your phone is more accurate: it sizes the screen automatically, with no setup. Open this page on your phone, or calibrate this computer screen in the two steps below.'}
                </p>
                <h3 className={styles.step}>{he ? 'שלב 1: התאימו את הכרטיס' : 'Step 1: Match a bank card'}</h3>
                <p className={styles.hint}>
                  {he
                    ? 'הניחו כרטיס אשראי אמיתי על המסך, מעל הכרטיס המצויר. גררו את המחוון עד שהכרטיס האמיתי מכסה בדיוק את המצויר.'
                    : 'Hold a real bank card flat against the screen, on top of the drawn card. Drag the slider until your card covers the drawn one exactly.'}
                </p>
                <div className={styles.calibrate}>
                  <div className={styles.card} style={{ width: CARD_LONG_EDGE_MM * scale }} aria-hidden="true">
                    <span className={styles.cardChip} />
                    <span className={styles.cardStripe} />
                  </div>
                </div>
                <input
                  className={styles.slider}
                  type="range"
                  min={MIN_PX_PER_MM}
                  max={MAX_PX_PER_MM}
                  step={0.01}
                  value={scale}
                  onChange={(e) => updateScale(Number(e.target.value))}
                  aria-label={he ? 'כיול גודל הכרטיס' : 'Card size calibration'}
                />
                <h3 className={styles.step}>{he ? 'שלב 2: התאימו את הטבעת' : 'Step 2: Match your ring'}</h3>
              </>
            )}
            <p className={styles.hint}>
              {he
                ? 'הניחו על המסך טבעת שמתאימה לכם, והזיזו את המחוון עד שהעיגול תואם את הקוטר הפנימי שלה.'
                : 'Lay a ring that fits you on the screen and drag the slider until the circle matches its inside edge.'}
            </p>
          </>
        ) : (
          <>
            <p className={styles.hint}>
              {he
                ? 'מדדו את היקף האצבע בעזרת חוט או רצועת נייר, או את הקוטר הפנימי של טבעת קיימת, והזינו במ״מ.'
                : 'Wrap a string or paper strip around your finger, or measure the inside of a ring you own, and enter it in millimetres.'}
            </p>
            <div className={styles.units}>
              <label className={styles.radio}>
                <input type="radio" name="unit" checked={unit === 'circumference'} onChange={() => setUnit('circumference')} />
                {he ? 'היקף' : 'Circumference'}
              </label>
              <label className={styles.radio}>
                <input type="radio" name="unit" checked={unit === 'diameter'} onChange={() => setUnit('diameter')} />
                {he ? 'קוטר' : 'Diameter'}
              </label>
            </div>
            <label className={styles.field}>
              <input
                className={styles.input}
                type="number"
                inputMode="decimal"
                min={0}
                step={0.1}
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder={unit === 'circumference' ? '54' : '17'}
                dir="ltr"
              />
              <span>{he ? 'מ״מ' : 'mm'}</span>
            </label>
            {typed !== '' && !typedValid && (
              <p className={styles.warn}>
                {he ? 'הערך נראה לא סביר. בדקו שהמדידה במילימטרים.' : 'That looks off. Check the measurement is in millimetres.'}
              </p>
            )}
          </>
        )}
        </div>
        <div className={styles.right}>
        {mode === 'screen' && (
          <>
            <div className={styles.stage}>
              <div
                className={styles.circle}
                style={{ width: diameter * scale, height: diameter * scale }}
                aria-hidden="true"
              >
                <span className={styles.diameterLine} />
                <span className={styles.diameterLabel}>{diameter.toFixed(1)} {he ? 'מ״מ' : 'mm'}</span>
              </div>
            </div>
            <input
              className={styles.slider}
              type="range"
              min={MIN_DIAMETER_MM}
              max={MAX_DIAMETER_MM}
              step={0.1}
              value={diameter}
              onChange={(e) => setDiameter(Number(e.target.value))}
              aria-label={he ? 'קוטר פנימי של הטבעת' : 'Ring inner diameter'}
            />
          </>
        )}
        {result && (
          <div className={styles.result} aria-live="polite">
            <div className={styles.sizes}>
              <div className={styles.size}>
                <span className={styles.sizeValue}>{result.eu}</span>
                <span className={styles.sizeLabel}>EU / ISO</span>
              </div>
              <div className={styles.size}>
                <span className={styles.sizeValue}>{result.us}</span>
                <span className={styles.sizeLabel}>US</span>
              </div>
              <div className={styles.size}>
                <span className={styles.sizeValue}>{result.diameter.toFixed(1)}</span>
                <span className={styles.sizeLabel}>{he ? 'קוטר, מ״מ' : 'Diameter, mm'}</span>
              </div>
            </div>
            <a className={styles.cta} href={whatsappHref(locale, message)} target="_blank" rel="noopener noreferrer">
              {he ? 'שלחו לנו את המידה בוואטסאפ' : 'Send us your size on WhatsApp'}
            </a>
          </div>
        )}
        <p className={styles.note}>
          {he
            ? 'בין שתי מידות? בחרו את הגדולה. מידה אחרת? כל טבעת מיוצרת בהזמנה.'
            : 'Between sizes? Go up. Any size can be made to order.'}
        </p>
        </div>
        </div>
      </div>
    </div>
  )
}

function RingGlyph() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="15" r="6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M9.5 4.5h5l1.7 2.4L12 10.4 7.8 6.9z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M7.8 6.9h8.4" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}
