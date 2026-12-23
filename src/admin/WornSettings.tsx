import { useCallback, useEffect, useRef, useState } from 'react'
import {
  fetchWornItems,
  addWornItem,
  removeWornItem,
  reorderWornItems,
  updateWornItem,
  uploadToStorage,
  publicUrl,
  type WornItemRow,
} from './adminData'
import { loadImage, processPhoto, blobContentType, blobExt, type ProcessedPhoto } from './imagePipeline'
import { loadVideoMeta, captureVideoPoster, assertVideoSize } from './videoPipeline'
import { CropModal } from './CropModal'
import type { Area } from 'react-easy-crop'
import { WORN_MAX_SHOWN } from '../data/wornLimit'

/** The homepage row shows only this many (the first ones that are switched on, in list order). */
const MAX_SHOWN = WORN_MAX_SHOWN

export function WornSettings() {
  const [items, setItems] = useState<WornItemRow[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Upload flow
  const [uploading, setUploading] = useState(false)
  const [pendingImage, setPendingImage] = useState<{ src: string; img: HTMLImageElement } | null>(null)
  const [queue, setQueue] = useState<File[]>([]) // photos still waiting to be cropped
  const [photoTotal, setPhotoTotal] = useState(0)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    try {
      setItems(await fetchWornItems())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load (has the worn_items migration been applied?)')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function handleToggle(id: string, visible: boolean) {
    setError(null)
    setItems((prev) => prev && prev.map((i) => (i.id === id ? { ...i, is_visible: visible } : i)))
    try {
      await updateWornItem(id, { is_visible: visible })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update')
      load()
    }
  }

  async function handleRemove(id: string) {
    setItems((prev) => prev && prev.filter((i) => i.id !== id))
    try {
      await removeWornItem(id)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to remove')
      load()
    }
  }

  // --- upload new media (WORN owns its files; nothing is attached to a piece) ---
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
    await load()
  }

  async function handleCropConfirm(crop: Area) {
    if (!pendingImage) return
    setUploading(true)
    setError(null)
    try {
      const processed: ProcessedPhoto = await processPhoto(pendingImage.img, crop)
      const id = crypto.randomUUID()
      const base = `worn/${id}`
      const [pThumb, pMedium, pLarge] = await Promise.all([
        uploadToStorage(`${base}-thumb.${blobExt(processed.thumbnail)}`, processed.thumbnail, blobContentType(processed.thumbnail)),
        uploadToStorage(`${base}-medium.${blobExt(processed.medium)}`, processed.medium, blobContentType(processed.medium)),
        uploadToStorage(`${base}-large.${blobExt(processed.large)}`, processed.large, blobContentType(processed.large)),
      ])
      await addWornItem({ id, kind: 'photo', path_thumbnail: pThumb, path_medium: pMedium, path_large: pLarge })
      URL.revokeObjectURL(pendingImage.src)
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
    if (files.length === 0) return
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
      const { meta, video } = await loadVideoMeta(file)
      assertVideoSize(meta)
      const poster = await captureVideoPoster(video)
      const id = crypto.randomUUID()
      const base = `worn/${id}`
      const [pVideo, pPoster] = await Promise.all([
        uploadToStorage(`${base}-video.mp4`, file, file.type || 'video/mp4'),
        uploadToStorage(`${base}-poster.${blobExt(poster)}`, poster, blobContentType(poster)),
      ])
      await addWornItem({ id, kind: 'video', path_video: pVideo, path_poster: pPoster })
      URL.revokeObjectURL(video.src)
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
          if (prev) reorderWornItems(prev.map((r) => r.id)).catch((e) => setError(e instanceof Error ? e.message : 'Reorder failed'))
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
  
  return (
    <div>
      <div className="toolbar">
        <h2 style={{ fontSize: '1rem' }}>WORN section</h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn" type="button" disabled={uploading} onClick={() => photoInputRef.current?.click()}>
            {uploading ? <span className="spinner" /> : '+ Photos'}
          </button>
          <button className="btn secondary" type="button" disabled={uploading} onClick={() => videoInputRef.current?.click()}>
            + Videos
          </button>
          <input ref={photoInputRef} type="file" accept="image/*" multiple hidden onChange={handlePhotoPick} />
          <input ref={videoInputRef} type="file" accept="video/*" multiple hidden onChange={handleVideoPick} />
        </div>
      </div>
      <p className="helpText">
        Pick the images for the homepage "WORN" scroll — the site shows at most {MAX_SHOWN} at once: the first {MAX_SHOWN} that are switched on, in the order below. Any switched-on image past that is marked "Not shown on site". Use the checkbox on each row to show or hide it (hidden ones stay in the list so you can bring them back). Drag to reorder. These images belong only to this section — they are not attached to any piece. If nothing is shown, the site auto-picks photos from the pieces.
      </p>

      <p className="helpText" style={{ fontWeight: 600 }}>
        {Math.min(shownCount, MAX_SHOWN)} / {MAX_SHOWN} shown on the site
        {shownCount > MAX_SHOWN ? ` — ${shownCount - MAX_SHOWN} more switched on but cut off (turn some off or drag them up)` : ''}
      </p>

      {error && <div className="alert error">{error}</div>}

      {!items ? (
        <span className="spinner" />
      ) : items.length === 0 ? (
        <p className="helpText">No images yet — the site is auto-picking photos per piece.</p>
      ) : (
        <div ref={containerRef}>
          {items.map((item) => (
            <div key={item.id} data-row-id={item.id} className={draggingId === item.id ? 'pieceRow dragging' : 'pieceRow'} style={item.is_visible && !overLimitIds.has(item.id) ? undefined : { opacity: 0.5 }}>
              <span className="grip" onPointerDown={onGripPointerDown(item.id)} title="Drag to reorder">
                ⠿
              </span>
              {(item.kind === 'photo' ? item.path_thumbnail : item.path_poster) ? (
                <img className="thumb" src={publicUrl((item.kind === 'photo' ? item.path_thumbnail : item.path_poster)!)} alt="" />
              ) : (
                <div className="thumb" />
              )}
              <div className="info">
                <div className="name">{item.kind === 'video' ? 'Video' : 'Photo'}</div>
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

      {pendingImage && photoTotal > 1 && (
        <div style={{ position: 'fixed', top: 8, left: '50%', transform: 'translateX(-50%)', zIndex: 1000, background: '#fff', padding: '0.3rem 0.8rem', borderRadius: 6, fontWeight: 600 }}>
          Photo {photoTotal - queue.length} of {photoTotal}
        </div>
      )}
      {pendingImage && <CropModal imageSrc={pendingImage.src} onCancel={handleCropCancel} onConfirm={handleCropConfirm} />}
    </div>
  )
}
