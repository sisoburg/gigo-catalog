import type { ReactNode } from 'react'
import styles from './WhatsAppButton.module.css'

/** The page's call to action: opens WhatsApp with a message about the piece. */
export function WhatsAppButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className={styles.button} href={href} target="_blank" rel="noopener noreferrer">
      <span className={styles.label}>{children}</span>
      <span className={styles.badge} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22">
          <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M9 8.3c-.5.6-.6 1.4-.3 2.3.9 2.3 2.8 4.1 5.1 5 .8.3 1.6.1 2.2-.4l.4-.5c.2-.3.1-.6-.1-.8l-1.5-.9c-.3-.2-.6-.1-.8.1l-.5.6c-1-.4-1.9-1.200-2.400-2.200l.5-.5c.2-.2.3-.5.1-.8L9.900 8.200c-.2-.2-.6-.2-.9.100z" fill="currentColor" />
        </svg>
      </span>
    </a>
  )
}
