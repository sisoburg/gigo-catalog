import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import type { Piece } from '../../data/types'
import { useLanguage } from '../../i18n/LanguageContext'
import { useScrollReveal } from '../../hooks/useScrollReveal'
import styles from './WornStory.module.css'

// Optional on purpose: the section still works if the photo is ever removed.
const originals = import.meta.glob('../../assets/worn/chaya-original.*', { eager: true, import: 'default' }) as Record<string, string>
const chayaOriginal = Object.values(originals)[0]

const GRID_SIZE = 9
const HERO_CELL = 4 // centre of the 3x3

interface Tile {
  slug: string
  name: string
  src: string
  alt: string
}

function tileFor(piece: Piece, locale: 'en' | 'he', preferFresh: boolean): Tile {
  const photos = piece.gallery.filter((m) => m.kind === 'photo')
  const photo = (preferFresh ? photos[1] : undefined) ?? photos[0] ?? piece.cover
  return { slug: piece.slug, name: piece.name[locale], src: photo.medium, alt: photo.alt[locale] }
}

/** The grandmother story, then the family: a still 3x3 grid with Chaya in the
 *  middle. */
export function WornStory({ pieces }: { pieces: Piece[] }) {
  const { locale } = useLanguage()
  const he = locale === 'he'
  const storyRef = useScrollReveal<HTMLDivElement>()

  const tiles = useMemo(() => {
    if (pieces.length < 2) return null
    const heroPiece = pieces.find((p) => p.slug === 'chaya') ?? pieces[0]
    const others = pieces.filter((p) => p !== heroPiece)
    const hero = { ...tileFor(heroPiece, locale, false), src: heroPiece.cover.medium }
    const rest: Tile[] = []
    for (let i = 0; i < GRID_SIZE - 1; i++) {
      rest.push(tileFor(others[i % others.length], locale, i < others.length))
    }
    const list = [...rest.slice(0, HERO_CELL), hero, ...rest.slice(HERO_CELL)]
    return list
  }, [pieces, locale])

  const heading = he ? 'חלק מהתכשיטים נושאים את הסיפור של סבתא' : "Some pieces carry a grandmother's story"

  return (
    <>
      <section className={styles.story}>
        <div ref={storyRef} className={styles.storyInner}>
          {chayaOriginal && (
            <figure className={styles.polaroid}>
              <img src={chayaOriginal} alt={he ? 'טבעת האירוסין המקורית של סבתא של איילה' : "Ayala's grandmother's original engagement ring"} loading="lazy" />
              <figcaption>{he ? 'הטבעת המקורית' : 'The original'}</figcaption>
            </figure>
          )}
          <div className={styles.copy}>
            <h2 className={styles.heading}>{heading}</h2>
            <p>
              {he
                ? 'חיה התחילה כטבעת האירוסין של סבתא של איילה. שמרנו על הנשמה שלה, ונתנו לה צורה חדשה.'
                : "Chaya began as the engagement ring of Ayala's grandmother. We kept its soul and gave it a new shape."}
            </p>
          </div>
        </div>
      </section>

      {tiles && (
        <section className={styles.family} aria-label={he ? 'הקולקציה' : 'The family of pieces'}>
          <div className={styles.grid}>
            {tiles.map((tile, i) => (
              <Link key={`${tile.slug}-${i}`} to={`/piece/${tile.slug}/`} className={styles.cell} aria-label={tile.name}>
                <img src={tile.src} alt={tile.alt} loading="lazy" />
                {i === HERO_CELL && <span className={styles.name}>{tile.name}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
