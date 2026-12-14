import { ArrowUp } from 'lucide-react'
import { site } from '../content/site'

const year = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-8 text-sm text-fg-subtle sm:flex-row sm:items-center">
        <p>
          © {year} {site.fullName}. Designed and built with React, TypeScript and Motion.
        </p>
        <a href="#top" className="inline-flex items-center gap-2 transition-colors hover:text-fg">
          Back to top
          <ArrowUp className="size-4" />
        </a>
      </div>
    </footer>
  )
}
