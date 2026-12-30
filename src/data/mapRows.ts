import { supabase } from '../lib/supabase'
import { categoryOf } from '../lib/categories'
import { materialsLine } from '../lib/materials'
import { PIECE_ART } from '../lib/artDirection'
import type { Tables } from '../lib/database.types'
import type { Piece, PieceMedia, PhotoMedia, HeroMedia } from './types'

/** A path starting with "/" is a file in this repo's public/ folder (e.g.
 *  "/videos/hero.mp4"), served by GitHub Pages so it costs no Supabase egress. */
export function publicUrl(path: string): string {
  if (path.startsWith('/')) return import.meta.env.BASE_URL.replace(/\/$/, '') + path
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl
}

export function mapMediaRow(row: Tables<'media'>): PieceMedia {
  if (row.kind === 'video') {
    return {
      kind: 'video',
      src: publicUrl(row.path_video!),
      poster: publicUrl(row.path_poster!),
      alt: { en: row.alt_en, he: row.alt_he },
    }
  }
  return {
    kind: 'photo',
    id: row.id,
    thumbnail: publicUrl(row.path_thumbnail!),
    medium: publicUrl(row.path_medium!),
    large: publicUrl(row.path_large!),
    alt: { en: row.alt_en, he: row.alt_he },
  }
}

/** Groups a flat pieces+media query result into the app's Piece[] shape. */
export function mapPieceRows(
  pieceRows: Tables<'pieces'>[],
  mediaRows: Tables<'media'>[],
): Piece[] {
  const mediaByPiece = new Map<string, Tables<'media'>[]>()
  for (const row of mediaRows) {
    const list = mediaByPiece.get(row.piece_id) ?? []
    list.push(row)
    mediaByPiece.set(row.piece_id, list)
  }
  for (const list of mediaByPiece.values()) list.sort((a, b) => a.sort_order - b.sort_order)

  return pieceRows.map((p): Piece => {
    const mediaRowsForPiece = mediaByPiece.get(p.id) ?? []
    const art = PIECE_ART[p.slug]
    const photoRow = (id?: string) => mediaRowsForPiece.find((m) => m.kind === 'photo' && m.id === id)
    const coverRow = photoRow(art?.cover) ?? mediaRowsForPiece.find((m) => m.is_cover) ?? mediaRowsForPiece[0]
    const hoverRow = photoRow(art?.hover) ?? mediaRowsForPiece.find((m) => m.kind === 'photo' && m !== coverRow)
    // The piece page opens on the same two photos its card showed.
    const lead = [coverRow, hoverRow].filter((m) => m !== undefined)
    const gallery = [...lead, ...mediaRowsForPiece.filter((m) => !lead.includes(m))].map(mapMediaRow)
    const cover: PhotoMedia =
      coverRow && coverRow.kind === 'photo'
        ? (mapMediaRow(coverRow) as PhotoMedia)
        : {
            kind: 'photo',
            thumbnail: '',
            medium: '',
            large: '',
            alt: { en: '', he: '' },
          }
    return {
      id: p.id,
      slug: p.slug,
      name: { en: p.name_en.trim(), he: p.name_he.trim() },
      // Strictly true: a database without the column yet changes nothing.
      materials: materialsLine({ en: p.materials_en, he: p.materials_he }, p.gold_available === true),
      description: { en: p.description_en, he: p.description_he },
      price: p.price ?? undefined,
      goldAvailable: p.gold_available === true,
      category: categoryOf(p.slug, p.category),
      cover,
      hover: hoverRow ? (mapMediaRow(hoverRow) as PhotoMedia) : undefined,
      gallery,
    }
  })
}

export function mapHeroRow(row: Tables<'site_settings'> | null): HeroMedia | null {
  if (!row) return null
  if (row.hero_kind === 'video' && row.hero_path_video) {
    return { kind: 'video', src: publicUrl(row.hero_path_video), poster: row.hero_path_poster ? publicUrl(row.hero_path_poster) : undefined }
  }
  if (row.hero_kind === 'photo' && row.hero_path_image) {
    return { kind: 'photo', src: publicUrl(row.hero_path_image) }
  }
  return null
}
