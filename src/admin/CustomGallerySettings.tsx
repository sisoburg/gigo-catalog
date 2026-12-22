import { useCallback, useEffect, useRef, useState } from 'react'
import {
  fetchCustomGallery,
  addCustomGalleryItem,
  updateCustomGalleryItem,
  deleteCustomGalleryItem,
  reorderCustomGallery,
  uploadToStorage,
  publicUrl,
  type CustomGalleryRow,
} from './adminData'
import { loadImage, cropToCanvas, resizeCanvas, canvasToWebp, blobContentType, blobExt } from './imagePipeline'

const LARGE = 1600
const THUMB = 700

/** Photos are kept whole (no crop): the site lays them out at their own proportions. */
async function processWhole(file: File): Promise<{ thumb: Blob; large: Blob }> {
  const img = await loadImage(file)
  const full = cropToCanvas(img, { x: 0, y: 0, width: img.naturalWidth, height: img.naturalHeight }, LARGE)
  URL.revokeObjectURL(img.src)
  const [large, thumb] = await Promise.all([canvasToWebp(full, 0.85), canvasToWebp(resizeCanvas(full, THUMB), 0.8)])
  return { thumb, large }
}

export function CustomGallerySettings() {
  const [items, setItems] = useState<CustomGalleryRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    try {
      setItems(await fetchCustomGallery())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load (has the custom_gallery migration been applied?)')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length === 0) return
    setError(null)
    try {
      for (let i = 0; i < files.length; i++) {
        setUploading(`Uploading ${i + 1} of ${files.length}…`)
        const { thumb, large } = await processWhole(files[i])
        const stamp = `${Date.now()}-${i}`
        const thumbPath = `custom/${stamp}-thumb.${blobExt(thumb)}`
        const largePath = `custom/${stamp}.${blobExt(large)}`
        await Promise.all([uploadToStorage(thumbPath, thumb, blobContentType(thumb)), uploadToStorage(largePath, large, blobContentType(large))])
        const row = await addCustomGalleryItem(thumbPath, largePath)
        setItems((prev) => [...(prev ?? []), row])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(null)
    }
  }

  function patchLocal(id: string, patch: Partial<CustomGalleryRow>) {
    setItems((prev) => prev && prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }

  async function save(id: string, patch: Parameters<typeof updateCustomGalleryItem>[1]) {
    setError(null)
    try {
      await updateCustomGalleryItem(id, patch)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save')
      load()
    }
  }

  async function move(id: string, dir: -1 | 1) {
    if (!items) return
    const i = items.findIndex((r) => r.id === id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= items.length) return
    const next = [...items]
    ;[next[i], next[j]] = [next[j], next[i]]
    setItems(next)
    try {
      await reorderCustomGallery(next.map((r) => r.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reorder')
      load()
    }
  }

  async function remove(row: CustomGalleryRow) {
    if (!confirm('Delete this photo?')) return
    setError(null)
    try {
      await deleteCustomGalleryItem(row)
      setItems((prev) => prev && prev.filter((r) => r.id !== row.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete')
    }
  }

  return (
    <div>
      <h2 style={{ fontSize: '1rem', marginBottom: '0.4rem' }}>Custom work gallery</h2>
      <p className="helpText">
        Photos of people with the custom pieces you made for them. They appear on the home page in this order, so use the arrows to
        reorder. A caption is optional (for example a first name or what the piece is). Hide a photo to keep it here without showing it.
      </p>
      {error && <div className="alert error">{error}</div>}

      <div style={{ margin: '0.75rem 0' }}>
        <button className="btn secondary small" type="button" disabled={!!uploading} onClick={() => inputRef.current?.click()}>
          {uploading ? (
            <>
              <span className="spinner" /> {uploading}
            </>
          ) : (
            'Add photos'
          )}
        </button>
        <input ref={inputRef} type="file" accept="image/*,.heic,.heif" multiple hidden onChange={handleFiles} />
      </div>

      {!items ? (
        <span className="spinner" />
      ) : items.length === 0 ? (
        <p className="helpText">No photos yet. The section stays hidden on the site until there's at least one visible photo.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.9rem' }}>
          {items.map((row, i) => (
            <div key={row.id} className="card" style={{ marginBottom: 0, opacity: row.is_visible ? 1 : 0.6 }}>
              <img
                src={publicUrl(row.path_thumb)}
                alt=""
                style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 6, background: '#eee', display: 'block' }}
              />
              <div className="field" style={{ marginTop: '0.6rem', marginBottom: '0.5rem' }}>
                <label>Caption (English)</label>
                <input
                  value={row.caption_en}
                  onChange={(e) => patchLocal(row.id, { caption_en: e.target.value })}
                  onBlur={(e) => save(row.id, { caption_en: e.target.value })}
                />
              </div>
              <div className="field" style={{ marginBottom: '0.5rem' }}>
                <label>כיתוב (עברית)</label>
                <input
                  dir="rtl"
                  value={row.caption_he}
                  onChange={(e) => patchLocal(row.id, { caption_he: e.target.value })}
                  onBlur={(e) => save(row.id, { caption_he: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <button className="btn secondary small" type="button" disabled={i === 0} onClick={() => move(row.id, -1)} aria-label="Move earlier">
                  ←
                </button>
                <button
                  className="btn secondary small"
                  type="button"
                  disabled={i === items.length - 1}
                  onClick={() => move(row.id, 1)}
                  aria-label="Move later"
                >
                  →
                </button>
                <label style={{ display: 'flex', gap: '0.3rem', alignItems: 'center', fontSize: '0.8rem', marginInlineStart: 'auto' }}>
                  <input
                    type="checkbox"
                    checked={row.is_visible}
                    onChange={(e) => {
                      patchLocal(row.id, { is_visible: e.target.checked })
                      save(row.id, { is_visible: e.target.checked })
                    }}
                  />
                  Show
                </label>
                <button className="btn secondary small" type="button" onClick={() => remove(row)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
