import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Every route change starts at the top; React Router doesn't do it itself. */
export function ScrollReset() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}
