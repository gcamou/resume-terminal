// @ts-check
import { defineConfig } from 'astro/config';

// Static output; served by Cloudflare Pages. API routes live in /functions (Pages Functions).
export default defineConfig({
  site: 'https://gcamou.io',
  trailingSlash: 'never',
  // Emit /print/resume.html instead of /print/resume/index.html so Cloudflare Pages serves
  // /print/resume without redirecting to a trailing slash.
  build: { format: 'file' },
  // English at /, Latin American Spanish at /es.
  i18n: {
    locales: ['en', 'es'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
});
