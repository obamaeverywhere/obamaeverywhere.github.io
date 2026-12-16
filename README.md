# Maheer: Portfolio

Single-page portfolio built with React, TypeScript, Vite, Tailwind CSS v4, Motion, Lenis and Lucide icons.

```bash
npm install
npm run dev       # local dev server
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
```

## Editing content

All copy and links live in `src/content/`. Components hold no text.

| File | What it controls |
| --- | --- |
| `src/content/site.ts` | Name, roles, hero copy, the three hero **journey statements**, **email / GitHub / LinkedIn** links and the **handles** shown on the contact buttons, portrait, education, contact copy, nav items, public site URL |
| `src/content/about.ts` | About heading, paragraphs, areas of interest |
| `src/content/experience.ts` | Plotline and Gotcha entries (role, description, tags, optional status and URL) |
| `src/content/projects.ts` | The five projects (summary, features, tech, **repo URL**, optional `live` link shown as "Play it") |
| `src/content/skills.ts` | Skill groups |

Any link set to `null` renders as a clearly labelled, non-clickable "coming soon" state. Nothing renders as `href="#"`. Replace `null` with the real value and the UI switches to a working link automatically.

## Placeholders still to fill in

- [ ] `projects[*].repo`: 3-DOF Robotic Arm, Arduino + ROS 2, Mars Outpost
- [ ] `experience[*].url`: Plotline and Gotcha websites (optional)
- [ ] `site.url` once the domain is known (turns on canonical, `og:url`, absolute share-image URLs and `sitemap.xml`)

## Portrait

The About section prints `public/maheer-tajwar.webp` on a 3D badge hanging from a lanyard (drag, throw or tap to flip; the back shows `public/avatar.webp`). To change the photo, replace that file and update `portrait.width`/`height` in `src/content/site.ts`; a landscape photo around 1000px wide fits the badge best. Without WebGL the plain photo is shown instead.

## Design system

Tokens are defined in the `@theme` block of `src/index.css`:

- **Base:** void `#08070a`, obsidian `#100e13`, hairlines `#232028`
- **Text:** snow `#edeae6`, mist `#bfb8c1`, subtle `#8b8491`
- **Accent:** ember `#e0794f`, used sparingly (section labels, the primary outlined CTA, active states)
- **Atmosphere:** indigo/teal aurora haze and film grain
- **Type:** Archivo (display and body) and IBM Plex Mono (uppercase tracked labels), both self-hosted via Fontsource
- **Components:** `.eyebrow`, `.btn-ember`, `.btn-line`, `.ember-dot`, `.spotlight`

## Scroll journey

- **Smooth scrolling:** Lenis provides inertial scrolling, and in-page anchors are handled by Lenis, respecting each section's `scroll-margin-top`.
- **Pinned hero:** the hero (`src/components/Hero.tsx`) is 340svh tall on desktop and 440svh on phones (more finger travel per stage, so a flick can't skip it) with a sticky 100svh stage. Its scroll progress is shared through `src/lib/journey.ts` and drives:
  - the intro dissolving (the wordmark's tracking widens, then blurs);
  - three statements that focus in and out (timing in `stageRanges`);
  - `MachineSystem`: a wireframe computer assembles and powers on, a short program types itself out on its screen, then its lines fly out into a running system (`track → classify → rotate → render`) wired around the machine, with data packets looping through it;
  - the aurora and violet haze.
- **Content sheet:** the sections after the hero sit in a wrapper with `-mt-[100svh]`, so they slide up over the hero's final frame.
- **Readout and rail:** the bottom-left readout shows the current journey stage and appears only while the hero is pinned. The section rail appears only at ≥1280px, where the gutter fits it.
- **Reduced motion:** with `prefers-reduced-motion`, Lenis and pinning are disabled and the statements render as a static row.
- **Project stack:** the project cards (`ProjectStack` in `src/components/Projects.tsx`) pin below the nav one after another; each card slides over the previous one, which shrinks and dims. Keyboard focus on a covered card scrolls it back into view.
- **Phones (under 640px):** a shorter hero journey, with the computer animation above the text; the project stack with compact cards; a shorter project carousel (vertical swipes on it still scroll the page); heat arcs in a shorter band behind the Contact headline; the portrait (shown unedited) right after the About heading. Canvases draw at 1.5× pixel density on touch devices, and covers buried in the project stack stop drawing.
- **Always starts at the top:** every load and refresh starts at the top of the hero (`src/main.tsx` turns off scroll restoration and drops any `#section` hash).

## Structure

```
src/
  content/            typed content (edit here)
  components/
    Hero, MachineSystem pinned scroll journey: computer builds itself → code on its screen → running system (2D canvas)
    Nav, Hud          top nav with scroll-spy; HUD readout + section rail (real scroll state)
    About, Portrait, Experience, Projects, ProjectDialog, Skills, Contact, Footer
    Life, TravelGallery  "Beyond code": table tennis and outdoors notes, travel photo carousel
    EffectBoundary    keeps a failing WebGL effect from taking the page down
    covers/           generative project covers (galaxy, IK arm, serial/ROS graph, Mars map, gesture puzzle)
    reactbits/        React Bits components (see below)
  hooks/              canvas loop (DPR cap, off-screen/tab pause), scroll-spy, pointer
  lib/journey.ts      shared hero scroll progress + stage timing
```

The covers are illustrations, not screenshots: the arm cover solves real 2-link inverse kinematics toward the cursor, and the COSMOS cover is a lightweight 2D take on the galaxy, not the 72k-particle shader version.

## React Bits components

Vendored from [React Bits](https://reactbits.dev) into `src/components/reactbits/`, with small local changes (lint fixes, a `<span>` root for BlurText, an `ariaLabel` prop, no third-party sample photos, required `items` for CircularCarousel):

| Component | Where |
| --- | --- |
| BlurText | Section headings focus in word by word |
| DecryptedText | Section labels ("01 · ABOUT") decode on entering view |
| ClickSpark | Small ember sparks on click, across the page content |
| CircularCarousel | "From my gallery" in the Beyond code section: travel photos on a slowly turning 3D ring. Hovering lifts a card slightly; clicking, tapping or Enter opens the whole uncropped photo (close with ×, Esc or a click outside). Zoomed in on phones (local `zoom` prop) and idles once settled. Vertical swipes still scroll the page. Loaded only near the screen; no third-party sample photos |
| Heatwave | Warm arcs rising behind the Contact section, reacting to the cursor. WebGL2, lazy-loaded |
| Lanyard | The portrait as a 3D badge on a swinging strap, in About (desktop and phones). three.js, loaded only when About is near the screen |

The gallery photos in `public/travel/` are Maheer's own, resized to WebP with all metadata (including any location) stripped. To change them, replace the files and edit `gallery` in `src/content/life.ts`.

## SEO

`build/seo.ts` generates search metadata from `src/content/` at build time:

- JSON-LD (schema.org `Person` + `WebSite`) for Maheer Tajwar, linking GitHub and LinkedIn via `sameAs`;
- a plain-text version of the hero inside `#root` for crawlers that don't run JavaScript (the app replaces it on load);
- `robots.txt` and `llms.txt`;
- once `site.url` (or the `SITE_URL` environment variable) is set: `<link rel="canonical">`, `og:url`, absolute share-image URLs and `sitemap.xml`.

After deploying, to get the site found for "Maheer Tajwar":

1. Set `site.url` and rebuild.
2. Add the site to [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters), submit `sitemap.xml`, and request indexing.
3. Link the site from the GitHub profile (website field and profile README) and the LinkedIn profile (contact info and featured section). Links from profiles Google already trusts are the strongest signal that this site is the same person.

## Security

- No backend, forms, cookies or third-party requests: scripts, fonts and images are all served from the site itself.
- The production build ships a Content-Security-Policy `<meta>` tag (`vite.config.ts`) that only allows the site's own origin.
- `public/_headers` sets clickjacking, MIME-sniffing, referrer and permissions headers on Netlify and Cloudflare Pages. On another host, set the same headers in its config.
- Links only render for `http(s):`, `mailto:` and `#` URLs; external links use `rel="noopener noreferrer"`.
- The email address is public on the page, so expect some spam.

## Accessibility and performance

- Respects `prefers-reduced-motion`: no smooth scrolling or pinned journey, canvases render a single still frame, and reveal animations are reduced to fades.
- Skip link, semantic landmarks, keyboard-accessible mobile menu (Escape, focus trap, focus return) and a native `<dialog>` for project details.
- Canvases cap device pixel ratio and pause when off-screen or when the tab is hidden.
- Last local Lighthouse run (production preview): Performance 86, Accessibility 100, Best Practices 100, SEO 100, CLS 0. The main cost is JavaScript work at startup (total blocking time about 0.5 s on Lighthouse's throttled CPU).
