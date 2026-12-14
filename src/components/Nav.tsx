import { Menu, X } from 'lucide-react'
import { AnimatePresence, motion, useMotionValueEvent } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { navItems, site } from '../content/site'
import { useActiveSection } from '../hooks/useActiveSection'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { journeyProgress } from '../lib/journey'

const ids = navItems.map((n) => n.id)
const links = navItems.filter((n) => n.id !== 'contact')

/** Pixel-art avatar shown beside the name (public/avatar.webp). */
function Mark() {
  return (
    <img
      src={`${import.meta.env.BASE_URL}avatar.webp`}
      alt=""
      width={36}
      height={36}
      decoding="async"
      className="size-9 rounded-full bg-ink-900 object-cover ring-1 ring-line [image-rendering:pixelated]"
    />
  )
}

export function Nav() {
  const active = useActiveSection(ids)
  const reduce = usePrefersReducedMotion()
  const [scrolled, setScrolled] = useState(false)
  // Over the pinned hero scene the nav stays transparent, as part of the scene.
  const [inJourney, setInJourney] = useState(true)
  useMotionValueEvent(journeyProgress, 'change', (v) => setInJourney(v < 0.9))
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Mobile menu: Escape to close, focus first link on open, trap Tab, restore focus, lock scroll.
  useEffect(() => {
    if (!open) return
    const btn = buttonRef.current
    panelRef.current?.querySelector<HTMLElement>('a')?.focus()
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = [btn, ...panelRef.current.querySelectorAll<HTMLElement>('a')].filter(
          (el): el is HTMLElement => !!el,
        )
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    const onResize = () => window.innerWidth >= 768 && setOpen(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
      btn?.focus()
    }
  }, [open])

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        aria-hidden="true"
        className={`absolute inset-0 -z-10 border-b border-line bg-ink-950/85 backdrop-blur-md transition-opacity duration-500 ${
          (scrolled && (reduce || !inJourney)) || open ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <nav aria-label="Primary" className="flex items-center justify-between px-6 py-5 sm:px-10 sm:py-7">
        <a
          href="#top"
          className="group flex items-center gap-3 text-fg"
          onClick={() => setOpen(false)}
          aria-label={`${site.name}, back to top`}
        >
          <span className="transition-transform duration-500 ease-aura group-hover:scale-110">
            <Mark />
          </span>
          <span className="pl-[0.3em] font-display text-[0.95rem] font-semibold tracking-[0.3em] uppercase">
            {site.name}
          </span>
        </a>

        <div className="hidden items-center gap-9 md:flex">
          <ul className="flex items-center gap-8">
            {links.map((item) => {
              const isActive = active === item.id
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`relative block py-1 font-mono text-[0.7rem] tracking-[0.22em] uppercase transition-colors duration-300 ${
                      isActive ? 'text-fg' : 'text-fg-muted hover:text-fg'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute -bottom-1 left-0 right-[0.22em] h-px bg-ember"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                  </a>
                </li>
              )
            })}
          </ul>
          <a
            href="#contact"
            aria-current={active === 'contact' ? 'true' : undefined}
            className="btn-ember !px-5 !py-2.5"
          >
            <span className="ember-dot" aria-hidden="true" />
            Contact
          </a>
        </div>

        <button
          ref={buttonRef}
          type="button"
          className="grid size-10 place-items-center rounded-full text-fg-muted transition-colors hover:text-fg md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mx-4 mt-3 rounded-2xl border border-line bg-ink-900 p-3 shadow-2xl md:hidden"
          >
            <ul className="flex flex-col">
              {navItems.map((item, i) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline justify-between rounded-xl px-4 py-3.5 font-display text-2xl font-medium tracking-tight text-fg transition-colors hover:bg-white/5"
                  >
                    {item.label}
                    <span className="font-mono text-[0.65rem] tracking-[0.2em] text-fg-subtle">0{i + 1}</span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
