import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { lazy, Suspense, useState, type ReactNode } from 'react'
import { site } from '../content/site'
import { GitHubIcon, InstagramIcon, LinkedInIcon } from './Icons'
import { isCoarsePointer, isCompactViewport } from '../lib/device'
import { EffectBoundary } from './EffectBoundary'
import { LinkOrPlaceholder } from './LinkOrPlaceholder'
import { Reveal } from './Reveal'
import { SectionLabel } from './SectionHeading'

/** React Bits Heatwave (WebGL2), split out of the main bundle. */
const Heatwave = lazy(() => import('./reactbits/Heatwave'))

const DESKTOP_HEAT = {
  spacing: 1.15,
  spread: 1.6,
  heat: 0.9,
  fill: 0.2,
  haze: 0.3,
  grain: 0.15,
  fade: 0.4,
  opacity: 0.4,
  mouseStrength: 0.8,
}

/** Phones: the section is tall and narrow, with text over most of it. */
const PHONE_HEAT = {
  spacing: 1.4,
  spread: 1.2,
  heat: 0.85,
  fill: 0.15,
  haze: 0.25,
  grain: 0.12,
  fade: 0.55,
  opacity: 0.34,
  mouseStrength: 1.2,
}

export function Contact() {
  const { contact, links } = site
  const [compact] = useState(isCompactViewport)
  const [coarse] = useState(isCoarsePointer)

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden py-28 sm:py-40">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {/* Heat rising from the bottom edge. It warms around the cursor, or
            under a finger on touch screens; tapping the background sends a wave.
            Phones: a shorter area behind the headline (the arcs scale with the
            canvas height, so a tall narrow canvas flattens them into bands),
            fading out at its lower edge before the buttons and links. */}
        <div className="absolute inset-x-0 top-0 h-[34rem] [mask-image:linear-gradient(to_bottom,black_62%,transparent)] sm:inset-0 sm:h-auto sm:[mask-image:none]">
          <EffectBoundary>
            <Suspense fallback={null}>
              <Heatwave
                source="bottom"
                colors={['#2a1f5c', '#5b6fd6', '#8c7ad9', '#e0794f', '#f2b48c']}
                {...(compact ? PHONE_HEAT : DESKTOP_HEAT)}
                // Touch screens are high-density; 1x keeps the shader cheap there.
                dpr={coarse ? 1 : undefined}
              />
            </Suspense>
          </EffectBoundary>
        </div>
        {/* Aurora horizon */}
        <div
          className="aurora-b absolute -bottom-1/3 left-1/2 h-[80%] w-[120%] -translate-x-1/2 rounded-[50%]"
          style={{
            background:
              'radial-gradient(closest-side, rgb(224 121 79 / 0.16), rgb(91 111 214 / 0.1) 45%, transparent 75%)',
          }}
        />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink-950 to-transparent" />
      </div>

      <div className="mx-auto max-w-6xl px-6">
        <Reveal className="text-center">
          <SectionLabel index="05" label="Contact" center />
          <h2
            id="contact-title"
            className="mx-auto mt-8 max-w-5xl font-display text-display-lg font-medium text-balance"
          >
            <span className="block">{contact.headline[0]}</span>
            <span className="block text-fg-muted">{contact.headline[1]}</span>
          </h2>
        </Reveal>

        <div className="mt-20 grid gap-12 border-t border-line pt-12 lg:grid-cols-12">
          <Reveal delay={0.1} className="lg:col-span-6">
            <p className="max-w-lg text-lg leading-relaxed text-fg-muted text-pretty">{contact.text}</p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <EmailButton email={links.email} />
            </div>
          </Reveal>

          <Reveal delay={0.18} className="lg:col-span-5 lg:col-start-8">
            <ul className="divide-y divide-line border-y border-line">
              <ContactRow
                label="Email"
                value={links.email}
                href={links.email ? `mailto:${links.email}` : null}
                icon={<Mail className="size-4" />}
                external={false}
              />
              <ContactRow
                label="GitHub"
                value={site.handles.github}
                href={links.github}
                icon={<GitHubIcon className="size-4" />}
              />
              <ContactRow
                label="LinkedIn"
                value={site.handles.linkedin}
                href={links.linkedin}
                icon={<LinkedInIcon className="size-4" />}
              />
              <ContactRow
                label="Instagram"
                value={site.handles.instagram}
                href={links.instagram}
                icon={<InstagramIcon className="size-4" />}
              />
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/**
 * One contact channel: icon and label, with the handle itself as a pill
 * button linking out. Missing links render the labelled placeholder.
 */
function ContactRow({
  label,
  value,
  href,
  icon,
  external = true,
}: {
  label: string
  value: string | null
  href: string | null
  icon: ReactNode
  external?: boolean
}) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-5">
      <span className="flex items-center gap-4">
        <span className="grid size-10 place-items-center rounded-full border border-line text-fg-muted">{icon}</span>
        <span className="eyebrow">{label}</span>
      </span>
      <LinkOrPlaceholder
        href={href}
        external={external}
        placeholderLabel={`${label} link coming soon`}
        className="group inline-flex max-w-full items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm text-fg transition-colors duration-300 hover:border-ember/70 focus-visible:border-ember"
      >
        {href && <span className="sr-only">{label}: </span>}
        <span className="truncate">{value ?? 'Coming soon'}</span>
        {href && (
          <ArrowUpRight
            aria-hidden="true"
            className="size-4 shrink-0 text-fg-subtle transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember"
          />
        )}
      </LinkOrPlaceholder>
    </li>
  )
}

function EmailButton({ email }: { email: string | null }) {
  const [copied, setCopied] = useState(false)

  if (!email) {
    return (
      <span role="note" className="btn-ember cursor-not-allowed opacity-60" title="Email address coming soon">
        <Mail className="size-4" />
        Email address coming soon
      </span>
    )
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* Clipboard may be unavailable; the mailto link still works. */
    }
  }

  return (
    <>
      <a href={`mailto:${email}`} className="group btn-ember">
        <Mail className="size-4" />
        Get in touch
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
      <button type="button" onClick={copy} className="btn-line">
        {copied ? <Check className="size-4 text-ember" /> : <Copy className="size-4" />}
        <span aria-live="polite">{copied ? 'Copied' : 'Copy email'}</span>
      </button>
    </>
  )
}
