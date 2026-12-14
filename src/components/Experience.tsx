import { ArrowUpRight } from 'lucide-react'
import { experience, experienceHeading } from '../content/experience'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="relative py-24 sm:py-32">
      {/* Soft violet wash to separate the section without a hard edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/4 -z-10 h-2/3"
        style={{
          background: 'radial-gradient(ellipse 50% 50% at 15% 50%, rgb(224 121 79 / 0.06), transparent 70%)',
        }}
      />

      <div className="mx-auto grid max-w-6xl gap-16 px-6 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SectionHeading index="02" label="Experience" title={experienceHeading} id="experience-title" />
          </div>
        </div>

        <ol className="relative lg:col-span-7">
          {/* Timeline spine */}
          <span
            aria-hidden="true"
            className="absolute bottom-4 left-[7px] top-4 w-px bg-gradient-to-b from-ember/60 via-line-strong to-transparent"
          />
          {experience.map((item, i) => (
            <li key={item.company} className="relative pb-16 pl-12 last:pb-0 sm:pl-16">
              <span aria-hidden="true" className="absolute left-0 top-3 grid size-[15px] place-items-center">
                <span className="absolute size-[15px] rounded-full bg-ember/15" />
                <span className="size-[7px] rounded-full bg-ember shadow-[0_0_14px_rgb(224_121_79/0.9)]" />
              </span>

              <Reveal delay={0.08 * i}>
                <article className="group">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <p className="eyebrow">{item.domain}</p>
                    {item.status && (
                      <span className="rounded-full border border-ember/40 px-2.5 py-0.5 font-mono text-[0.62rem] tracking-[0.2em] text-ember uppercase">
                        {item.status}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 font-display text-display-md font-medium">
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 hover:text-white"
                      >
                        {item.company}
                        <ArrowUpRight className="size-6 text-fg-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </a>
                    ) : (
                      item.company
                    )}
                  </h3>
                  <p className="mt-3 font-mono text-[0.75rem] tracking-[0.2em] text-fg-muted uppercase">{item.role}</p>

                  <p className="mt-5 max-w-xl leading-relaxed text-fg-muted text-pretty">{item.description}</p>

                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 font-mono text-[0.75rem] tracking-[0.12em] text-ember underline-offset-4 hover:underline"
                    >
                      {item.url.replace(/^https?:\/\//, '')}
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  )}

                  <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2" aria-label={`${item.company} focus areas`}>
                    {item.tags.map((t) => (
                      <li key={t} className="flex items-center gap-2 text-sm text-fg-subtle">
                        <span aria-hidden="true" className="size-1 rounded-full bg-fg-subtle/60" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
