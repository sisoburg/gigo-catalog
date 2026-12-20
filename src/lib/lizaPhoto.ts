import type { Piece } from '../data/types'

/** The clean product shot of the Liza ring (the piece people personalise). */
export function lizaPhoto(pieces: Piece[]) {
  const liza = pieces.find((p) => p.slug.includes('liza')) ?? pieces.find((p) => p.name.en.toLowerCase() === 'liza')
  if (!liza) return undefined
  return liza.gallery.filter((m) => m.kind === 'photo')[1] ?? liza.cover
}
