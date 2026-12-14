import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { Reveal } from './Reveal'
import BlurText from './reactbits/BlurText'
import DecryptedText from './reactbits/DecryptedText'

type Props = {
  index: string
  label: string
  title: string
  id?: string
  className?: string
  align?: 'left' | 'center'
}

/**
 * "● 01 · ABOUT" mono label above a flat, tightly tracked display heading.
 * The label decodes and the heading words focus in from a blur as they enter
 * view (React Bits DecryptedText / BlurText); both render plain text under
 * reduced motion.
 */
export function SectionHeading({ index, label, title, id, className = '', align = 'left' }: Props) {
  const reduce = usePrefersReducedMotion()
  const center = align === 'center'
  return (
    <div className={`${center ? 'text-center' : ''} ${className}`}>
      <Reveal>
        <SectionLabel index={index} label={label} center={center} />
      </Reveal>
      <h2 id={id} className="mt-6 font-display text-display-lg font-medium text-balance text-fg">
        {reduce ? (
          title
        ) : (
          <BlurText
            text={title}
            delay={70}
            stepDuration={0.4}
            blur={12}
            distance={18}
            direction="bottom"
            rootMargin="0px 0px -10% 0px"
            className={center ? 'justify-center' : ''}
          />
        )}
      </h2>
    </div>
  )
}

/** Uppercase mono glyphs only, so the decode never flashes lowercase or symbols. */
const DECODE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

function LabelText({ text }: { text: string }) {
  return (
    <DecryptedText
      text={text}
      animateOn="view"
      sequential
      speed={38}
      characters={DECODE_CHARS}
      encryptedClassName="text-fg-subtle"
    />
  )
}

export function SectionLabel({ index, label, center }: { index: string; label: string; center?: boolean }) {
  const text = `${index} · ${label.toUpperCase()}`
  if (center) {
    return (
      <p className="eyebrow flex items-center justify-center gap-3 text-ember">
        <span aria-hidden="true" className="h-px w-7 bg-ember/60" />
        <LabelText text={text} />
        <span aria-hidden="true" className="h-px w-7 bg-ember/60" />
      </p>
    )
  }
  return (
    <p className="eyebrow flex items-center gap-3 text-ember">
      <span className="ember-dot" aria-hidden="true" />
      <LabelText text={text} />
    </p>
  )
}
