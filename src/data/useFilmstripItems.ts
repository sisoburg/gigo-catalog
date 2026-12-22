import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { publicUrl } from './mapRows'
import type { PieceMedia } from './types'

const NO_ALT = { en: '', he: '' }

/** WORN images, set via /admin/worn — independent of any piece. `items` is
 *  `null` while loading and `[]` once loaded if there are none. */
export function useFilmstripItems(): { items: PieceMedia[] | null } {
  const [items, setItems] = useState<PieceMedia[] | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const { data, error } = await supabase.from('worn_items').select('*').eq('is_visible', true).order('sort_order')
      if (cancelled) return
      if (error || !data) {
        setItems([])
        return
      }
      const mapped: PieceMedia[] = []
      for (const row of data) {
        if (row.kind === 'video' && row.path_video) {
          mapped.push({ kind: 'video', src: publicUrl(row.path_video), poster: row.path_poster ? publicUrl(row.path_poster) : '', alt: NO_ALT })
        } else if (row.kind === 'photo' && row.path_medium && row.path_thumbnail && row.path_large) {
          mapped.push({
            kind: 'photo',
            thumbnail: publicUrl(row.path_thumbnail),
            medium: publicUrl(row.path_medium),
            large: publicUrl(row.path_large),
            alt: NO_ALT,
          })
        }
      }
      setItems(mapped)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  return { items }
}
