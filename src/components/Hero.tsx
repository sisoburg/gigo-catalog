import { useLanguage } from '../i18n/LanguageContext'
import { t } from '../i18n/strings'
import type { HeroMedia } from '../data/types'
import logoWhite from '../assets/brand/logo-white.png'
import styles from './Hero.module.css'

interface HeroProps {
  media: HeroMedia
}

export function Hero({ media }: HeroProps) {
  const { locale } = useLanguage()
  return (
    <section className={styles.hero}>
      {media.kind === 'video' ? (
        <video
          className={styles.image}
          src={media.src}
          poster={media.poster}
          autoPlay
          muted
          loop
          playsInline
        />
      ) : (
        <img className={styles.image} src={media.src} alt={t('siteName', locale)} />
      )}
      <div className={styles.scrim} />
      <div className={styles.content}>
        <p className={styles.tagline}>{t('tagline', locale)}</p>
        <h1 className={styles.title}>
          <img className={styles.logo} src={logoWhite} alt={locale === 'he' ? 'GIGO גיגו תכשיטים' : 'GIGO Jewelry'} />
        </h1>
      </div>
    </section>
  )
}
