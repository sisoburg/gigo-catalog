export type Field = 'blue' | 'sage' | 'beige'

/** Which paper a route sits on. Mirrored by the inline script in index.html,
 *  which paints it before React mounts. */
export function fieldFor(pathname: string): Field {
  if (pathname === '/') return 'blue'
  if (pathname.startsWith('/custom')) return 'sage'
  return 'beige'
}
