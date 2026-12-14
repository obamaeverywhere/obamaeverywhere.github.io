export type Experience = {
  company: string
  role: string
  domain: string
  description: string
  /** Optional short status note. Only use facts that are confirmed. */
  status?: string
  tags: string[]
  url: string | null
}

export const experienceHeading = 'Building beyond the classroom.'

export const experience: Experience[] = [
  {
    company: 'Gotcha',
    role: 'Co-Founder',
    domain: 'Education technology',
    description:
      'A peer-to-peer consultation platform designed to connect students in open-credit university systems.',
    status: 'Pre-launch',
    tags: ['Peer-to-peer', 'Academic consultation', 'Open-credit systems'],
    url: 'https://gotchabd.com',
  },
  {
    company: 'Plotline',
    role: 'Chief Technology Officer',
    domain: 'Real-estate technology',
    description:
      'A real-estate technology startup building a lightweight web-based apartment simulation platform that helps property developers present apartments to prospective clients.',
    tags: ['Web platform', 'Apartment simulation', 'PropTech'],
    url: null,
  },
]
