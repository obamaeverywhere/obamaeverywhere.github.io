import type { ReactNode } from 'react'

type Props = {
  href: string | null
  children: ReactNode
  /** Accessible description of the placeholder state, e.g. "GitHub profile link coming soon". */
  placeholderLabel: string
  className?: string
  placeholderClassName?: string
  external?: boolean
}

const SAFE_HREF = /^(https?:\/\/|mailto:|#)/i

/**
 * Renders a real link when `href` is supplied; otherwise renders a visibly
 * labelled, non-interactive placeholder (never `href="#"`).
 */
export function LinkOrPlaceholder({
  href,
  children,
  placeholderLabel,
  className = '',
  placeholderClassName = '',
  external = true,
}: Props) {
  // Only ever emit http(s), mailto or in-page links, so a malformed or
  // javascript: URL in the content files can never reach an href.
  if (href && SAFE_HREF.test(href)) {
    return (
      <a
        href={href}
        className={className}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    )
  }
  return (
    <span
      className={`${className} ${placeholderClassName} cursor-not-allowed opacity-60`}
      title={placeholderLabel}
      aria-label={placeholderLabel}
      role="note"
    >
      {children}
    </span>
  )
}
