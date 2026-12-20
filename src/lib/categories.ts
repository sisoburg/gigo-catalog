export const CATEGORIES = [
  { id: 'rings', en: 'Rings', he: 'טבעות' },
  { id: 'necklaces', en: 'Necklaces', he: 'שרשראות ותליונים' },
  { id: 'earrings', en: 'Earrings', he: 'עגילים' },
  { id: 'bracelets', en: 'Bracelets', he: 'צמידים' },
] as const

export type CategoryId = (typeof CATEGORIES)[number]['id']

// Used until a piece has its own category saved in the database.
const BY_SLUG: Record<string, CategoryId> = {
  'chevron-gemstone-ring': 'rings',
  hadasa: 'rings',
  'signet-ring-liza': 'rings',
  'gemstone-dome-ring': 'rings',
  'piece-1791828783991': 'rings',
  chaya: 'rings',
  'cutout-flower-ring': 'rings',
  'green-stone-choker': 'necklaces',
  liya: 'necklaces',
  'silver-ball-necklace': 'necklaces',
  'disc-pendant-necklace': 'necklaces',
  'pebble-pendant-necklace': 'necklaces',
  'piece-1792657054618': 'necklaces',
  'piece-1792314152588': 'earrings',
  'ribbed-earrings-red': 'earrings',
  'ball-hoop-earrings': 'earrings',
}

export function categoryOf(slug: string, saved?: string | null): CategoryId | undefined {
  return CATEGORIES.find((c) => c.id === saved)?.id ?? BY_SLUG[slug]
}
