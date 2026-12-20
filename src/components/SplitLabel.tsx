import styles from './SplitLabel.module.css'

/** The Instagram signature: English on the left, Hebrew on the right, on one
 *  line. Both languages always show, whichever one the visitor has chosen. */
export function SplitLabel({ en, he, as: Tag = 'h2' }: { en: string; he: string; as?: 'h1' | 'h2' }) {
  return (
    <Tag className={styles.label}>
      <span lang="en" dir="ltr" className={styles.en}>
        {en}
      </span>
      <span lang="he" dir="rtl" className={styles.he}>
        {he}
      </span>
    </Tag>
  )
}
