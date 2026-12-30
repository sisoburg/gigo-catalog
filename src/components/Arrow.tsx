import styles from './Arrow.module.css'

/** A thin line ending in a dot, like the tip of the g. It points the way the text reads and grows when its link is hovered. */
export function Arrow({ back = false }: { back?: boolean }) {
  return <span className={back ? `${styles.arrow} ${styles.back}` : styles.arrow} aria-hidden="true" />
}
