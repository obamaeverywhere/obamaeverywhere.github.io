import { GraduationCap } from 'lucide-react'
import { about } from '../content/about'
import { experience } from '../content/experience'
import { site } from '../content/site'
import { Portrait } from './Portrait'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'

export function About() {
  const { education } = site

  return (
    <section id="about" aria-labelledby="about-title" className="relative py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-16 px-6 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <SectionHeading index="01" label="About" title={about.heading} id="about-title" />

          {/* Phones and tablets: the photo comes right after the heading instead of after all the text. */}
          <Reveal className="mx-auto mt-10 max-w-sm lg:hidden">
            <Portrait className="" />
          </Reveal>

          <div className="mt-10 space-y-6 text-lg leading-relaxed text-fg-muted text-pretty">
            {about.paragraphs.map((p, i) => (
              <Reveal key={i} delay={0.05 * i}>
                <p className={i === 0 ? 'text-xl text-fg sm:text-[1.35rem] sm:leading-relaxed' : ''}>{p}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4 lg:col-start-9 lg:pt-4" aria-label="Portrait and quick facts">
          <Reveal delay={0.1}>
            <Portrait className="mb-10 hidden lg:block" />
            <dl className="divide-y divide-line border-y border-line">
              <div className="py-6">
                <dt className="eyebrow">Education</dt>
                <dd className="mt-3 flex gap-3">
                  <GraduationCap className="mt-0.5 size-5 shrink-0 text-ember" aria-hidden="true" />
                  <span>
                    <span className="block font-display text-lg tracking-tight">{education.degree}</span>
                    <span className="mt-1 block text-sm text-fg-muted">
                      {education.school}, {education.location}
                    </span>
                  </span>
                </dd>
              </div>

              <div className="py-6">
                <dt className="eyebrow">Building</dt>
                <dd className="mt-3 space-y-2">
                  {experience.map((e) => (
                    <p key={e.company} className="flex items-baseline justify-between gap-4">
                      <span className="font-display text-lg tracking-tight">{e.company}</span>
                      <span className="text-sm text-fg-muted">{e.role}</span>
                    </p>
                  ))}
                </dd>
              </div>

              <div className="py-6">
                <dt className="eyebrow">Areas of interest</dt>
                <dd className="mt-4">
                  <ul className="flex flex-wrap gap-2">
                    {about.focus.map((f) => (
                      <li
                        key={f}
                        className="rounded-full border border-line px-3 py-1 text-xs text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                      >
                        {f}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </Reveal>
        </aside>
      </div>
    </section>
  )
}
