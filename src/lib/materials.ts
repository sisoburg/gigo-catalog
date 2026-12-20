/** The short materials line. A piece that also comes in gold reads "silver or
 *  gold"; the materials text typed in /admin only needs to name the silver. */
export function materialsLine(materials: { en: string; he: string }, goldAvailable: boolean) {
  if (!goldAvailable) return materials
  return {
    en: /gold/i.test(materials.en) ? materials.en : materials.en.replace(/sterling silver/i, '$& or gold'),
    he: materials.he.includes('זהב') ? materials.he : materials.he.replace(/כסף( 925)?/, '$& או זהב'),
  }
}
