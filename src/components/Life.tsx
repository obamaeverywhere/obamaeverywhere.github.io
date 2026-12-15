import { Mountain, TableTennis } from 'lucide-react'
import { life } from '../content/life'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'
import { TravelGallery } from './TravelGallery'

const noteIcons = { 'table-tennis': TableTennis, 'mountains-beaches': Mountain } as const

/** Beyond code: table tennis and the outdoors, then a ring of travel photos. */
export function Life() {
  return (
    <section id="life" aria-labelledby="life-title" className="relative py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full"
        style={{
          background: 'radial-gradient(ellipse 40% 35% at 15% 35%, rgb(224 121 79 / 0.06), transparent 70%)',
        }}
      />
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading index="05" label="Beyond code" title={life.heading} id="life-title" />

        {/* The outdoors. */}
        <div className="mt-16 grid border-t border-line md:grid-cols-2 md:gap-12">
          {life.notes.map((note, i) => {
            const Icon = noteIcons[note.id as keyof typeof noteIcons]
            return (
              <Reveal key={note.id} delay={0.08 * i} className="border-b border-line py-8 sm:py-10 md:border-b-0">
                <Icon aria-hidden="true" className="size-5 text-ember" strokeWidth={1.5} />
                <h3 className="mt-4 font-display text-2xl font-medium tracking-tight text-fg sm:text-[1.7rem]">{note.title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-fg-muted">{note.text}</p>
              </Reveal>
            )
          })}
        </div>

        <TravelGallery />
      </div>
    </section>
  )
}
