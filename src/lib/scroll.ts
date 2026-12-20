/** Native scroll to a page position; instant for reduced-motion visitors. */
export function scrollToY(y: number) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' })
}
