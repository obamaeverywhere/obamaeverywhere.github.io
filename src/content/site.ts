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
  instagram: string | null
}

export const site = {
  /** Short name, used for the hero wordmark and nav. */
  name: 'Maheer',
  /** Full name, used in visible text, the page title and search metadata. */
  fullName: 'Maheer Tajwar',
  /** Public URL of the deployed site (no trailing slash). Used for canonical/OG tags and the sitemap. */
  url: 'https://obamaeverywhere.github.io' as string | null,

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
      "I'm Maheer Tajwar, a Computer Science student at BRAC University. I build software, robotics projects and products.",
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
    instagram: 'https://www.instagram.com/_maheer.t_/',
  } satisfies SiteLinks as SiteLinks,

  /** Handles shown on the contact buttons instead of the full URLs. */
  handles: {
    github: '@obamaeverywhere',
    linkedin: '@maheer-tajwar',
    instagram: '@_maheer.t_',
  },

  /**
   * Portrait shown in the About section and used as the profile image in
   * search metadata. A file in public/, without a leading slash. The
   * descriptive file name helps image search.
   */
  portrait: {
    src: 'maheer-tajwar.webp' as string | null,
    /** Pixel size of the file, so the page reserves the right space before it loads. */
    width: 1004,
    height: 742,
    alt: 'Portrait of Maheer Tajwar',
  },

  /**
   * Google Search Console "HTML tag" verification code: just the content value,
   * e.g. 'AbC123...'. Leave null until you have one.
   */
  googleSiteVerification: 'lDzqS7r89fPkt13v7NUhECizS0nygkNufdLd5CFGsPw' as string | null,

  education: {
    degree: 'BSc in Computer Science and Engineering',
    school: 'BRAC University',
    location: 'Bangladesh',
  },

  contact: {
    headline: ['Have an interesting idea?', "Let's build something."],
    text: 'Open to collaborative projects and interesting technical challenges.',
  },
}

export const navItems = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'life', label: 'Life' },
  { id: 'contact', label: 'Contact' },
] as const

export type SectionId = (typeof navItems)[number]['id']
