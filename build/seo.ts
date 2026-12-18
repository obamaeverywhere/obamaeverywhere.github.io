import type { Plugin } from 'vite'
import { experience } from '../src/content/experience.ts'
import { projects } from '../src/content/projects.ts'
import { site } from '../src/content/site.ts'

/**
 * Search-engine plumbing generated from src/content, so it always matches the
 * page:
 *  - JSON-LD (schema.org Person + WebSite) naming Maheer Tajwar and linking
 *    his GitHub and LinkedIn as the same person;
 *  - a crawlable text version of the hero inside #root, replaced by the app on
 *    load (for crawlers and link previews that don't run JavaScript);
 *  - robots.txt, and once `site.url` (or the SITE_URL environment variable)
 *    is set: canonical + og:url, absolute share-image URLs and sitemap.xml.
 */

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const base = (process.env.SITE_URL || site.url)?.replace(/\/+$/, '') || null
const abs = (path: string) => (base ? `${base}${path}` : path)

/**
 * Other pages of this GitHub Pages domain, published from their own
 * repositories, that should also be in sitemap.xml so search engines find them.
 */
const otherPages = [
  'https://obamaeverywhere.github.io/I-wanna-Slap/', // KOSHAY DE! (browser game)
]

function jsonLd() {
  const sameAs = [site.links.github, site.links.linkedin, site.links.instagram].filter(Boolean)
  const person = {
    '@type': 'Person',
    '@id': abs('/#person'),
    name: site.fullName,
    alternateName: site.name,
    givenName: site.name,
    familyName: site.fullName.split(' ').slice(1).join(' '),
    ...(base ? { url: `${base}/` } : {}),
    ...(base && site.portrait.src ? { image: `${base}/${site.portrait.src}` } : {}),
    jobTitle: site.roles.slice(1, 3).join(', '),
    description: site.hero.intro.replace(/^I'm [^,]+, /, `${site.fullName} is `),
    ...(site.links.email ? { email: `mailto:${site.links.email}` } : {}),
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: site.education.school,
      address: { '@type': 'PostalAddress', addressCountry: site.education.location },
    },
    worksFor: experience.map((e) => ({ '@type': 'Organization', name: e.company, ...(e.url ? { url: e.url } : {}) })),
    knowsAbout: [
      'Software Engineering',
      'Artificial Intelligence',
      'Machine Learning',
      'Computer Vision',
      'Robotics',
      'ROS 2',
      'Graph Algorithms',
      'Technology Entrepreneurship',
    ],
    sameAs,
  }
  const website = {
    '@type': 'WebSite',
    '@id': abs('/#website'),
    name: `${site.fullName}`,
    alternateName: [site.name, `${site.fullName} Portfolio`],
    ...(base ? { url: `${base}/` } : {}),
    about: { '@id': abs('/#person') },
    author: { '@id': abs('/#person') },
    inLanguage: 'en',
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [person, website] })
}

/** Plain, visible text shown until the app mounts (same content as the hero). */
function shell() {
  const link = (href: string | null, label: string) =>
    href ? `<a href="${esc(href)}" rel="me noopener" style="color:#bfb8c1">${esc(label)}</a>` : ''
  const links = [
    link(site.links.github, 'GitHub'),
    link(site.links.linkedin, 'LinkedIn'),
    link(site.links.instagram, 'Instagram'),
    site.links.email ? link(`mailto:${site.links.email}`, 'Email') : '',
  ]
    .filter(Boolean)
    .join(' · ')
  return `<div style="min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;padding:2rem;text-align:center;color:#edeae6;font-family:system-ui,sans-serif">
        <h1 style="margin:0;font-size:clamp(2rem,6vw,4rem);font-weight:500;letter-spacing:.2em;text-transform:uppercase">${esc(site.fullName)}</h1>
        <p style="margin:0;color:#bfb8c1;letter-spacing:.2em;text-transform:uppercase;font-size:.75rem">${esc(site.roles.slice(1, 4).join(' · '))}</p>
        <p style="margin:0;max-width:40rem;color:#bfb8c1;line-height:1.6">${esc(site.hero.intro)}</p>
        <p style="margin:0;font-size:.85rem">${links}</p>
      </div>`
}

export function seo(): Plugin {
  return {
    name: 'seo',
    transformIndexHtml(html) {
      html = html.replace('<div id="root"></div>', `<div id="root">\n      ${shell()}\n    </div>`)
      if (base) {
        html = html
          // Share images must be absolute URLs. Vite may already have prefixed the base path.
          .replace(/(property="og:image" content=")[^"]*og-card\.png/, `$1${base}/og-card.png`)
          .replace(/(name="twitter:image" content=")[^"]*og-card\.png/, `$1${base}/og-card.png`)
      }
      return {
        html,
        tags: [
          { tag: 'script', attrs: { type: 'application/ld+json' }, children: jsonLd(), injectTo: 'head' },
          ...(site.googleSiteVerification
            ? [
                {
                  tag: 'meta',
                  attrs: { name: 'google-site-verification', content: site.googleSiteVerification },
                  injectTo: 'head' as const,
                },
              ]
            : []),
          ...(base
            ? [
                { tag: 'link', attrs: { rel: 'canonical', href: `${base}/` }, injectTo: 'head' as const },
                { tag: 'meta', attrs: { property: 'og:url', content: `${base}/` }, injectTo: 'head' as const },
              ]
            : []),
        ],
      }
    },
    generateBundle() {
      const robots = ['User-agent: *', 'Allow: /', ...(base ? ['', `Sitemap: ${base}/sitemap.xml`] : [])]
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots.join('\n') + '\n' })
      if (base) {
        const today = new Date().toISOString().slice(0, 10)
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${base}/</loc><lastmod>${today}</lastmod></url>
${otherPages.map((u) => `  <url><loc>${esc(u)}</loc></url>\n`).join('')}</urlset>
`,
        })
      }
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llmsTxt() })
    },
  }
}

/** Plain-markdown summary for AI assistants and search tools (llmstxt.org). */
function llmsTxt() {
  const lines = [
    `# ${site.fullName}`,
    '',
    `> ${site.hero.intro.replace(/^I'm [^,]+, /, `${site.fullName} is `)}`,
    '',
    `${site.education.degree}, ${site.education.school}, ${site.education.location}.`,
    '',
    '## Experience',
    ...experience.map((e) => `- ${e.role}, ${e.company}: ${e.description}`),
    '',
    '## Projects',
    ...projects.map((p) => `- ${p.title} (${p.category}): ${p.summary}`),
    '',
    '## Links',
    ...[
      site.links.github && `- [GitHub](${site.links.github})`,
      site.links.linkedin && `- [LinkedIn](${site.links.linkedin})`,
      site.links.instagram && `- [Instagram](${site.links.instagram})`,
      site.links.email && `- Email: ${site.links.email}`,
    ].filter(Boolean),
  ]
  return lines.join('\n') + '\n'
}
