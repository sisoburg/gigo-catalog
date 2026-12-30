import styles from './Arrow.module.css'

/** The long thin arrow. Points the way the text reads, and stretches when the
 *  link or button around it is hovered. */
export function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg className={back ? `${styles.arrow} ${styles.back}` : styles.arrow} viewBox="0 0 44 14" fill="none" aria-hidden="true">
      <path d="M0 7H43M37 1l6 6-6 6" stroke="currentColor" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
