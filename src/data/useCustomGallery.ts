import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { publicUrl } from './mapRows'

export interface CustomGalleryPhoto {
  id: string
  thumb: string
  large: string
  caption: { en: string; he: string }
}

/** Photos of people with their custom pieces, managed in /admin/custom.
 *  Empty while loading and on any error, so the section simply stays hidden. */
export function useCustomGallery(): CustomGalleryPhoto[] {
  const [photos, setPhotos] = useState<CustomGalleryPhoto[]>([])

  useEffect(() => {
    let cancelled = false
    supabase
      .from('custom_gallery')
      .select('*')
      .eq('is_visible', true)
      .order('sort_order')
      .then(({ data, error }) => {
        if (cancelled || error || !data) return
        setPhotos(
          data.map((r) => ({
            id: r.id,
            thumb: publicUrl(r.path_thumb),
            large: publicUrl(r.path_large),
            caption: { en: r.caption_en, he: r.caption_he },
          })),
        )
      })
    return () => {
      cancelled = true
    }
  }, [])

  return photos
}
