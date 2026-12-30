import { useEffect, useState } from 'react'
import { fetchAllPieces, fetchCategoryCovers, fetchPhotosForPieces, publicUrl, saveCategoryCovers, type MediaRow, type PieceRow } from './adminData'
import { CATEGORIES, categoryOf, type CategoryId } from '../lib/categories'
import { CATEGORY_ART, type CategoryCovers } from '../lib/artDirection'

/** Which photo stands for each category on the home page. */
export function CategorySettings() {
  const [data, setData] = useState<{ pieces: PieceRow[]; photos: MediaRow[] } | null>(null)
  const [covers, setCovers] = useState<CategoryCovers>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      // Drafts aren't on the site, so their photos can't be shown there either.
      const [allPieces, savedCovers] = await Promise.all([fetchAllPieces(), fetchCategoryCovers()])
      const pieces = allPieces.filter((p) => !p.is_draft)
      setCovers(savedCovers)
      setData({ pieces, photos: await fetchPhotosForPieces(pieces.map((p) => p.id)) })
    }
    load().catch((err) => setError(err instanceof Error ? err.message : (err?.message ?? 'Failed to load')))
  }, [])

  async function choose(category: CategoryId, mediaId: string | undefined) {
    const next = { ...covers, [category]: mediaId }
    setSaving(true)
    setError(null)
    try {
      await saveCategoryCovers(next)
      setCovers(next)
    } catch (err) {
      const message = (err as { message?: string } | null)?.message
      setError(`Could not save: ${message ?? 'unknown error'}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <h2 style={{ fontSize: '1rem', marginBottom: '0.4rem' }}>Category photos</h2>
      <p className="helpText">
        The main photo of each category on the home page. Pick any photo of a live piece in that category; it changes on the site right
        away. The home page shows it square, cropped as you see it here.
      </p>
      {error && <div className="alert error">{error}</div>}
      {!data && !error && <span className="spinner" />}

      {data &&
        CATEGORIES.map((c) => {
          const pieces = data.pieces.filter((p) => categoryOf(p.slug, p.category) === c.id)
          const photos = pieces.flatMap((p) => data.photos.filter((m) => m.piece_id === p.id).map((m) => ({ ...m, name: p.name_en })))
          const chosen = photos.find((m) => m.id === covers[c.id])
          const current = chosen ?? data.photos.find((m) => m.id === CATEGORY_ART[c.id].cover)
          return (
            <section key={c.id} className="card" aria-label={c.en}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: '0.9rem', margin: 0 }}>
                  {c.en} · {c.he}
                </h3>
                {chosen && (
                  <button className="btn secondary small" type="button" disabled={saving} onClick={() => choose(c.id, undefined)}>
                    Back to default
                  </button>
                )}
              </div>
              {photos.length === 0 ? (
                <p className="helpText">No live pieces in this category, so it isn't on the home page.</p>
              ) : (
                <div className="mediaGrid">
                  {photos.map((m) => {
                    const active = m.id === current?.id
                    return (
                      <button
                        key={m.id}
                        type="button"
                        className={active ? 'mediaItem pickItem active' : 'mediaItem pickItem'}
                        aria-pressed={active}
                        aria-label={`Use this photo of ${m.name} for ${c.en}`}
                        title={m.name}
                        disabled={saving}
                        onClick={() => choose(c.id, m.id)}
                      >
                        <img src={publicUrl(m.path_medium!)} alt="" loading="lazy" />
                        {active && <span className="coverBadge">MAIN</span>}
                      </button>
                    )
                  })}
                </div>
              )}
            </section>
          )
        })}
    </div>
  )
}
