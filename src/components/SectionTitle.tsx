import { useLanguage } from '../i18n/LanguageContext'
import styles from './SectionTitle.module.css'

/** Small tracked section title, in the visitor's language only. */
export function SectionTitle({ en, he }: { en: string; he: string }) {
  const { locale } = useLanguage()
  return <h2 className={styles.title}>{locale === 'he' ? he : en}</h2>
}
