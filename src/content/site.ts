/**
 * Site-wide identity and links.
 *
 * Any link set to `null` is treated as "not supplied yet": the UI renders a
 * clearly labelled, non-clickable placeholder instead of a broken link.
 * Replace `null` with the real value when it is available.
 */

export type SiteLinks = {
  email: string | null
  github: string | null
  linkedin: string | null
}

export const site = {
  /** Short name, used for the hero wordmark and nav. */
  name: 'Maheer',
  /** Full name, used in visible text, the page title and search metadata. */
  fullName: 'Maheer Tajwar',
  /** Public URL of the deployed site (no trailing slash). Used for canonical/OG tags and the sitemap. */
  url: 'https://obamaeverywhere.github.io/Maheer' as string | null,

  roles: [
    'Computer Science Undergraduate',
    'Software Engineer',
    'AI/ML Enthusiast',
    'Robotics Developer',
    'Technology Entrepreneur',
  ],

  hero: {
    eyebrow: 'Software · Intelligent systems · Robotics',
    headline: ['Building intelligent systems.', 'Turning ideas into reality.'],
    intro:
      "I'm Maheer Tajwar, a Computer Science undergraduate passionate about software engineering, artificial intelligence, robotics, and building technology-driven products.",
  },

  /**
   * Statements shown one at a time as the pinned hero scrolls.
   * Taken from the portfolio brief's three core messages.
   */
  journey: [
    { label: 'Software', text: 'I build software and intelligent systems.' },
    { label: 'Beyond', text: 'I explore robotics, AI, and scientific visualization.' },
    { label: 'Products', text: 'I turn ideas into products.' },
  ],

  links: {
    email: 'maheer@gotchabd.com',
    github: 'https://github.com/obamaeverywhere',
    linkedin: 'https://www.linkedin.com/in/maheer-tajwar-49a856271/',
  } satisfies SiteLinks as SiteLinks,

  /** Handles shown on the contact buttons instead of the full URLs. */
  handles: {
    github: '@obamaeverywhere',
    linkedin: '@maheer-tajwar',
  },

  /**
   * Portrait shown in the About section. Easiest: save the photo as
   * src/assets/portrait.jpg (or .jpeg/.png/.webp) and it is picked up at build
   * time. Alternatively put it in /public and set `src` to its path.
   */
  portrait: {
    src: null as string | null, // e.g. '/maheer.webp' once the photo is in public/
    alt: 'Portrait of Maheer Tajwar',
  },

  education: {
    degree: 'BSc in Computer Science and Engineering',
    school: 'BRAC University',
    location: 'Bangladesh',
  },

  contact: {
    headline: ['Have an interesting idea?', "Let's build something."],
    text: "I'm always interested in interesting technical challenges, collaborative projects, and opportunities to build meaningful products.",
  },
}

export const navItems = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
] as const

export type SectionId = (typeof navItems)[number]['id']
