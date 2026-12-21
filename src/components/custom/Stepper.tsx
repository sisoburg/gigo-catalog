import { useState } from 'react'
import { useLanguage } from '../../i18n/LanguageContext'
import { whatsappHref } from '../../lib/contact'
import styles from './Stepper.module.css'

export interface Step {
  title: { en: string; he: string }
  body: { en: string; he: string }
}

/** "How it works": the steps sit on one line that turns red as you move along.
 *  The last step ends in a WhatsApp link with a message about this piece. */
export function Stepper({ steps, message, label }: { steps: Step[]; message: { en: string; he: string }; label: string }) {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const [active, setActive] = useState(0)
  const last = steps.length - 1

  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <ol className={styles.track} style={{ '--progress': active / last, '--count': steps.length } as React.CSSProperties}>
        {steps.map((step, i) => (
          <li key={step.title.en}>
            <button
              type="button"
              className={i <= active ? `${styles.node} ${styles.reached}` : styles.node}
              aria-current={i === active ? 'step' : undefined}
              onClick={() => setActive(i)}
            >
              <span className={styles.dot}>{i + 1}</span>
              <span className={styles.title}>{step.title[locale]}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className={styles.panel} aria-live="polite">
        <p key={active} className={styles.body}>
          {steps[active].body[locale]}
        </p>
      </div>

      <div className={styles.actions}>
        {active < last ? (
          <button type="button" className={styles.next} onClick={() => setActive(active + 1)}>
            {he ? 'השלב הבא' : 'Next step'}
          </button>
        ) : (
          <a className={`${styles.next} ${styles.whatsapp}`} href={whatsappHref(locale, message[locale])} target="_blank" rel="noopener noreferrer">
            {he ? 'להתחיל בוואטסאפ' : 'Start on WhatsApp'}
          </a>
        )}
      </div>
    </div>
  )
}
