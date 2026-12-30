export type Field = 'blue' | 'sage' | 'blush'

/** Which colour a route is. Mirrored by the inline script in index.html,
 *  which paints it before React mounts. */
export function fieldFor(pathname: string): Field {
  if (pathname === '/') return 'blue'
  if (pathname.startsWith('/custom') || pathname.startsWith('/about')) return 'blush'
  return 'sage'
}
