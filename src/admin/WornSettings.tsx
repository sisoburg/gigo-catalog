import { useCallback, useEffect, useRef, useState } from 'react'
import {
  fetchFilmstripItems,
  fetchAllMediaForBrowsing,
  addFilmstripItem,
  removeFilmstripItem,
  reorderFilmstripItems,
  updateFilmstripItem,
  fetchAllPieces,
  fetchMediaForPiece,
  uploadToStorage,
  insertMediaRow,
  publicUrl,
  type PieceRow,
  type FilmstripItemWithMedia,
  type BrowsableMedia,
} from './adminData'
import { loadImage, processPhoto, blobContentType, blobExt, type ProcessedPhoto } from './imagePipeline'
import { loadVideoMeta, captureVideoPoster } from './videoPipeline'
import { CropModal } from './CropModal'
import type { Area } from 'react-easy-crop'
import { WORN_MAX_SHOWN } from '../data/wornLimit'

/** The homepage row shows only this many (the first ones that are switched on, in list order). */
const MAX_SHOWN = WORN_MAX_SHOWN

export function WornSettings() {
  const [items, setItems] = useState<FilmstripItemWithMedia[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [browserOpen, setBrowserOpen] = useState(false)
  const [browseMedia, setBrowseMedia] = useState<BrowsableMedia[] | null>(null)
  const [addingId, setAddingId] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Upload flow
  const [pieces, setPieces] = useState<PieceRow[]>([])
  const [uploadPieceId, setUploadPieceId] = useState('')
  const [uploading, setUploading] = useState(false)
  const [pendingImage, setPendingImage] = useState<{ src: string; img: HTMLImageElement } | null>(null)
  const [queue, setQueue] = useState<File[]>([]) // photos still waiting to be cropped
  const [photoTotal, setPhotoTotal] = useState(0)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    try {
      setItems(await fetchFilmstripItems())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function openBrowser() {
    setBrowserOpen(true)
    if (pieces.length === 0) {
      try {
        const all = await fetchAllPieces()
        setPieces(all)
        setUploadPieceId((cur) => cur || all[0]?.id || '')
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load pieces')
      }
    }
    if (!browseMedia) {
      try {
        setBrowseMedia(await fetchAllMediaForBrowsing())
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load media')
      }
    }
  }

  async function handleAdd(mediaId: string) {
    setAddingId(mediaId)
    try {
      // size/layer are unused now (the site styles each image itself).
      await addFilmstripItem(mediaId, 'tall', 'base', true)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add')
    } finally {
      setAddingId(null)
    }
  }

  async function handleToggle(id: string, visible: boolean) {
    setError(null)
    setItems((prev) => prev && prev.map((i) => (i.id === id ? { ...i, is_visible: visible } : i)))
    try {
      await updateFilmstripItem(id, { is_visible: visible })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update')
      load()
    }
  }

  async function handleRemove(id: string) {
    setItems((prev) => prev && prev.filter((i) => i.id !== id))
    try {
      await removeFilmstripItem(id)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to remove')
      load()
    }
  }

  // --- upload new media (attached to a piece, since every photo belongs to one) ---
  async function handlePhotoPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length === 0) return
    setError(null)
    setPhotoTotal(files.length)
    await showNextPhoto(files)
  }

  /** Opens the crop for the first file that can be read; the rest wait in the queue. */
  async function showNextPhoto(files: File[]) {
    const rest = files.slice()
    while (rest.length > 0) {
      const file = rest.shift()!
      try {
        const img = await loadImage(file)
        setPendingImage({ src: img.src, img })
        setQueue(rest)
        return
      } catch {
        setError(`Could not read ${file.name}`)
      }
    }
    setPendingImage(null)
    setQueue([])
    await closeAndReload()
  }

  async function closeAndReload() {
    setBrowseMedia(null)
    setBrowserOpen(false)
    await load()
  }

  async function addUploaded(mediaId: string) {
    await addFilmstripItem(mediaId, 'tall', 'base', true)
  }

  async function handleCropConfirm(crop: Area) {
    if (!pendingImage || !uploadPieceId) return
    setUploading(true)
    setError(null)
    try {
      const processed: ProcessedPhoto = await processPhoto(pendingImage.img, crop)
      const id = crypto.randomUUID()
      const base = `pieces/${uploadPieceId}/${id}`
      const [pThumb, pMedium, pLarge] = await Promise.all([
        uploadToStorage(`${base}-thumb.${blobExt(processed.thumbnail)}`, processed.thumbnail, blobContentType(processed.thumbnail)),
        uploadToStorage(`${base}-medium.${blobExt(processed.medium)}`, processed.medium, blobContentType(processed.medium)),
        uploadToStorage(`${base}-large.${blobExt(processed.large)}`, processed.large, blobContentType(processed.large)),
      ])
      const existing = await fetchMediaForPiece(uploadPieceId)
      await insertMediaRow({
        id,
        piece_id: uploadPieceId,
        kind: 'photo',
        path_thumbnail: pThumb,
        path_medium: pMedium,
        path_large: pLarge,
        sort_order: existing.length,
        is_cover: existing.length === 0,
      })
      URL.revokeObjectURL(pendingImage.src)
      await addUploaded(id)
      setPendingImage(null)
      await showNextPhoto(queue)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  /** Skips the photo being cropped; with more queued, moves on to the next one. */
  async function handleCropCancel() {
    if (pendingImage) URL.revokeObjectURL(pendingImage.src)
    setPendingImage(null)
    if (queue.length > 0) await showNextPhoto(queue)
    else setQueue([])
  }

  async function handleVideoPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length === 0 || !uploadPieceId) return
    setUploading(true)
    setError(null)
    const failed: string[] = []
    for (const file of files) {
      try {
        await uploadVideo(file)
      } catch (err) {
        failed.push(`${file.name}: ${err instanceof Error ? err.message : 'failed'}`)
      }
    }
    if (failed.length > 0) setError(`Some videos failed — ${failed.join('; ')}`)
    setUploading(false)
    await closeAndReload()
  }

  async function uploadVideo(file: File) {
    {
      const { video } = await loadVideoMeta(file)
      const poster = await captureVideoPoster(video)
      const id = crypto.randomUUID()
      const base = `pieces/${uploadPieceId}/${id}`
      const [pVideo, pPoster] = await Promise.all([
        uploadToStorage(`${base}-video.mp4`, file, file.type || 'video/mp4'),
        uploadToStorage(`${base}-poster.${blobExt(poster)}`, poster, blobContentType(poster)),
      ])
      const existing = await fetchMediaForPiece(uploadPieceId)
      await insertMediaRow({
        id,
        piece_id: uploadPieceId,
        kind: 'video',
        path_video: pVideo,
        path_poster: pPoster,
        sort_order: existing.length,
        is_cover: existing.length === 0,
      })
      URL.revokeObjectURL(video.src)
      await addUploaded(id)
    }
  }

  // --- drag reorder (same pointer-based pattern as the piece list) ---
  const onGripPointerDown = useCallback(
    (id: string) => (e: React.PointerEvent) => {
      e.preventDefault()
      setDraggingId(id)

      const onMove = (ev: PointerEvent) => {
        const container = containerRef.current
        if (!container) return
        const rowEls = Array.from(container.querySelectorAll<HTMLElement>('[data-row-id]'))
        let closestIndex = 0
        let closestDistance = Infinity
        rowEls.forEach((el, i) => {
          const rect = el.getBoundingClientRect()
          const midY = rect.top + rect.height / 2
          const distance = Math.abs(ev.clientY - midY)
          if (distance < closestDistance) {
            closestDistance = distance
            closestIndex = i
          }
        })
        setItems((prev) => {
          if (!prev) return prev
          const fromIndex = prev.findIndex((r) => r.id === id)
          if (fromIndex === -1 || fromIndex === closestIndex) return prev
          const next = prev.slice()
          const [moved] = next.splice(fromIndex, 1)
          next.splice(closestIndex, 0, moved)
          return next
        })
      }
      const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        setDraggingId(null)
        setItems((prev) => {
          if (prev) reorderFilmstripItems(prev.map((r) => r.id)).catch((e) => setError(e instanceof Error ? e.message : 'Reorder failed'))
          return prev
        })
      }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
    },
    [],
  )

  const shownCount = (items ?? []).filter((i) => i.is_visible).length
  // The site shows the first MAX_SHOWN switched-on images in list order; the rest are cut.
  const overLimitIds = new Set(
    (items ?? []).filter((i) => i.is_visible).slice(MAX_SHOWN).map((i) => i.id),
  )
  const selectedMediaIds = new Set((items ?? []).map((i) => i.media_id))

  return (
    <div>
      <div className="toolbar">
        <h2 style={{ fontSize: '1rem' }}>WORN section</h2>
        <button className="btn" type="button" onClick={openBrowser}>
          + Add media
        </button>
      </div>
      <p className="helpText">
        Pick the images for the homepage "WORN" scroll — the site shows at most {MAX_SHOWN} at once: the first {MAX_SHOWN} that are switched on, in the order below. Any switched-on image past that is marked "Not shown on site". Use the checkbox on each row to show or hide it (hidden ones stay in the list so you can bring them back). Drag to reorder. If nothing is shown, the site auto-picks.
      </p>

      <p className="helpText" style={{ fontWeight: 600 }}>
        {Math.min(shownCount, MAX_SHOWN)} / {MAX_SHOWN} shown on the site
        {shownCount > MAX_SHOWN ? ` — ${shownCount - MAX_SHOWN} more switched on but cut off (turn some off or drag them up)` : ''}
      </p>

      {error && <div className="alert error">{error}</div>}

      {!items ? (
        <span className="spinner" />
      ) : items.length === 0 ? (
        <p className="helpText">No curated items yet — the site is auto-picking photos per piece.</p>
      ) : (
        <div ref={containerRef}>
          {items.map((item) => (
            <div key={item.id} data-row-id={item.id} className={draggingId === item.id ? 'pieceRow dragging' : 'pieceRow'} style={item.is_visible && !overLimitIds.has(item.id) ? undefined : { opacity: 0.5 }}>
              <span className="grip" onPointerDown={onGripPointerDown(item.id)} title="Drag to reorder">
                ⠿
              </span>
              {item.media.kind === 'photo' ? (
                item.media.path_thumbnail ? (
                  <img className="thumb" src={publicUrl(item.media.path_thumbnail)} alt="" />
                ) : (
                  <div className="thumb" />
                )
              ) : item.media.path_poster ? (
                <img className="thumb" src={publicUrl(item.media.path_poster)} alt="" />
              ) : (
                <div className="thumb" />
              )}
              <div className="info">
                <div className="name">{item.media.piece_name || 'Untitled'}</div>
                <div className="meta">{item.media.kind === 'video' ? 'Video' : 'Photo'}</div>
              </div>
              <div className="actions" style={{ flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={item.is_visible}
                    onChange={(e) => handleToggle(item.id, e.target.checked)}
                  />
                  {!item.is_visible ? 'Hidden' : overLimitIds.has(item.id) ? 'Not shown on site (over limit)' : 'Shown'}
                </label>
                <button className="btn danger small" type="button" onClick={() => handleRemove(item.id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {browserOpen && (
        <div className="cropOverlay">
          <div style={{ padding: '0.75rem 1rem', background: '#111', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 600 }}>Add to WORN</span>
            <button className="btn secondary small" type="button" onClick={() => setBrowserOpen(false)} style={{ color: '#fff', borderColor: '#555' }}>
              Close
            </button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', background: 'var(--a-bg)' }}>
            <div style={{ marginBottom: '1rem' }}>
              <strong>Upload new</strong>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center', marginTop: '0.4rem' }}>
                <label>
                  Belongs to piece:{' '}
                  <select value={uploadPieceId} onChange={(e) => setUploadPieceId(e.target.value)}>
                    {pieces.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name_en || 'Untitled'}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="btn secondary small" type="button" disabled={uploading || !uploadPieceId} onClick={() => photoInputRef.current?.click()}>
                  {uploading ? <span className="spinner" /> : '+ Upload photo'}
                </button>
                <button className="btn secondary small" type="button" disabled={uploading || !uploadPieceId} onClick={() => videoInputRef.current?.click()}>
                  {uploading ? <span className="spinner" /> : '+ Upload video'}
                </button>
                <input ref={photoInputRef} type="file" accept="image/*" multiple hidden onChange={handlePhotoPick} />
                <input ref={videoInputRef} type="file" accept="video/*" multiple hidden onChange={handleVideoPick} />
              </div>
              <p className="helpText">You can pick several files at once; photos are cropped one after another (cancel skips that photo). The upload is saved to that piece's gallery too, and added to WORN automatically.</p>
            </div>
            <strong>Or pick an existing one</strong>
            {!browseMedia ? (
              <span className="spinner" />
            ) : (
              <div className="mediaGrid">
                {browseMedia.map((m) => {
                  const already = selectedMediaIds.has(m.id)
                  const thumb = m.kind === 'photo' ? m.path_thumbnail : m.path_poster
                  return (
                    <button
                      key={m.id}
                      type="button"
                      className="mediaItem"
                      disabled={already || addingId === m.id}
                      onClick={() => handleAdd(m.id)}
                      style={{ cursor: already ? 'default' : 'pointer', border: 'none', padding: 0, opacity: already ? 0.4 : 1 }}
                      title={already ? 'Already in WORN' : `Add ${m.piece_name}`}
                    >
                      {thumb ? <img src={publicUrl(thumb)} alt="" /> : <div style={{ width: '100%', height: '100%' }} />}
                      <div className="mediaActions">
                        <span />
                        {already ? (
                          <span className="coverBadge">ADDED</span>
                        ) : addingId === m.id ? (
                          <span className="coverBadge">
                            <span className="spinner" style={{ borderTopColor: '#000', borderColor: 'rgba(0,0,0,0.2)' }} />
                          </span>
                        ) : (
                          <span className="coverBadge">{m.piece_name || 'Untitled'}</span>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}
      {pendingImage && photoTotal > 1 && (
        <div style={{ position: 'fixed', top: 8, left: '50%', transform: 'translateX(-50%)', zIndex: 1000, background: '#fff', padding: '0.3rem 0.8rem', borderRadius: 6, fontWeight: 600 }}>
          Photo {photoTotal - queue.length} of {photoTotal}
        </div>
      )}
      {pendingImage && <CropModal imageSrc={pendingImage.src} onCancel={handleCropCancel} onConfirm={handleCropConfirm} />}
    </div>
  )
}
