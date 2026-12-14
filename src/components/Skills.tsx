import { skills, skillsHeading } from '../content/skills'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="relative py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full"
        style={{
          background: 'radial-gradient(ellipse 45% 40% at 85% 30%, rgb(91 111 214 / 0.07), transparent 70%)',
        }}
      />
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading index="04" label="Technical skills" title={skillsHeading} id="skills-title" />

        <div className="mt-16 border-t border-line">
          {skills.map((group, i) => (
            <Reveal key={group.title} delay={0.04 * i}>
              <div className="group grid gap-4 border-b border-line py-8 transition-colors duration-500 hover:bg-white/[0.015] sm:py-10 md:grid-cols-12 md:gap-8">
                <div className="md:col-span-4">
                  <p className="font-mono text-xs text-fg-subtle">
                    {String(i + 1).padStart(2, '0')} <span className="mx-1.5 text-line-strong">/</span> {group.note}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-medium tracking-tight transition-colors duration-500 group-hover:text-white sm:text-[1.7rem]">
                    {group.title}
                  </h3>
                </div>
                <ul className="flex flex-wrap items-baseline gap-x-2 gap-y-3 md:col-span-8 md:pt-6">
                  {group.items.map((item, j) => (
                    <li key={item} className="flex items-baseline gap-2">
                      <span className="text-lg text-fg-muted transition-colors duration-300 hover:text-fg sm:text-xl">
                        {item}
                      </span>
                      {j < group.items.length - 1 && (
                        <span aria-hidden="true" className="text-fg-subtle/50 transition-colors duration-500 group-hover:text-ember/70">
                          ·
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
