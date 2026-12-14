import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { seo } from './build/seo.ts'

/**
 * Content-Security-Policy for the production build. Everything (scripts,
 * fonts, images, cover textures) is served from the site itself, so the
 * policy only allows 'self'. Inline styles are needed for animated style
 * attributes. Not applied in dev, where Vite injects inline scripts.
 * frame-ancestors can't be set from a meta tag; see public/_headers.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  'upgrade-insecure-requests',
].join('; ')

function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
    ],
  }
}

// https://vite.dev/config/
export default defineConfig({
  // Path the site is served from. The site is a GitHub Pages user site at the
  // domain root ('/'); set BASE_PATH=/<repo>/ if it ever moves to a project site.
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss(), seo(), contentSecurityPolicy()],
})
