import { useEffect } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import { Arrow } from '../components/Arrow'
import { PieceGrid } from '../components/PieceGrid'
import { useLanguage } from '../i18n/LanguageContext'
import { useCatalog } from '../data/CatalogContext'
import { CATEGORIES, categoryPath } from '../lib/categories'
import styles from './Shop.module.css'

/** /shop/ shows every piece, category by category; /shop/<category>/ one of them. */
export function Shop() {
  const { category } = useParams<{ category?: string }>()
  const { locale } = useLanguage()
  const he = locale === 'he'
  const { pieces, loading, error } = useCatalog()

  const current = CATEGORIES.find((c) => c.id === category)
  const groups = [
    ...CATEGORIES.map((c) => ({ ...c, id: c.id as string, path: categoryPath(c.id), items: pieces.filter((p) => p.category === c.id) })),
    // A new piece with no category yet must still show.
    { id: 'other', en: 'More', he: 'עוד', path: '', items: pieces.filter((p) => !p.category) },
  ].filter((g) => g.items.length > 0)
  const shown = current ? groups.filter((g) => g.id === current.id) : groups
  const count = shown.reduce((n, g) => n + g.items.length, 0)
  const title = current ? current[locale] : he ? 'תכשיטים' : 'Shop'

  useEffect(() => {
    const previous = document.title
    document.title = current ? `${current.en} · ${current.he} | GIGO Jewelry גיגו תכשיטים` : 'Shop · תכשיטים | GIGO Jewelry גיגו תכשיטים'
    return () => {
      document.title = previous
    }
  }, [current])

  return (
    <main id="main" tabIndex={-1} className={styles.main} aria-busy={loading}>
      <header className={styles.head}>
        <p className={styles.count}>{loading || error ? '' : count}</p>
        <div>
          <h1 className={styles.title}>{title}</h1>
          <nav className={styles.filters} aria-label={he ? 'קטגוריות' : 'Categories'}>
            <NavLink to="/shop/" end>
              {he ? 'הכל' : 'All'}
            </NavLink>
            {CATEGORIES.map((c) => (
              <NavLink key={c.id} to={categoryPath(c.id)}>
                {c[locale]}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {error && <p className={styles.state}>{he ? 'שגיאה בטעינת הקולקציה. נסו לרענן.' : 'Something went wrong loading the collection. Try refreshing.'}</p>}
      {!loading && !error && count === 0 && <p className={styles.state}>{he ? 'הקולקציה תתעדכן בקרוב.' : 'The collection is being updated. Check back soon.'}</p>}

      {shown.map((g, i) => (
        <section key={g.id} className={styles.group} aria-label={g[locale]}>
          {!current && (
            <h2 className={styles.groupTitle}>
              {g.path ? (
                <Link to={g.path}>
                  {g[locale]} <Arrow />
                </Link>
              ) : (
                g[locale]
              )}
            </h2>
          )}
          <PieceGrid pieces={g.items} eagerCount={i === 0 ? 3 : 0} />
        </section>
      ))}
    </main>
  )
}
