export type Field = 'blue' | 'sage' | 'blush'

/** Which paper a route lies on. Mirrored by the inline script in index.html,
 *  which paints it before React mounts. */
export function fieldFor(pathname: string): Field {
  if (pathname === '/' || pathname.startsWith('/custom')) return 'blue'
  if (pathname.startsWith('/about')) return 'blush'
  return 'sage'
}
