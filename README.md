# gcamou.io

Personal site and interactive terminal resume for Gerardo Camou, Lead AI Architect.

Built with [Astro](https://astro.build) as a static site, hosted on Cloudflare Pages. Server-side
features (contact form, fit check, one-time codes) run as Cloudflare Pages Functions.

## Getting started

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
npm run check    # type and template checks
npm run pdf      # regenerate public/resume.pdf from resume.json (fails if it exceeds one page)
```

After editing `src/data/resume.json`, run `npm run pdf` and commit the updated `public/resume.pdf`
so the downloadable resume never drifts from the site.

Requires Node.js 22.23.4 or later.

## Structure

```
src/
  data/          resume.json — single source of truth for the site and the PDF (phase 2)
  components/    page sections: Hero, Terminal, Platform, Experience, Skills, FitCheck, Contact (phase 2+)
  layouts/       BaseLayout.astro — <head>, SEO and Open Graph tags, fonts
  pages/         index.astro
  styles/        tokens.css — colors, type and layout tokens from the approved design
public/          static files served as-is (images, favicon, generated resume.pdf)
functions/       Cloudflare Pages Functions: /api/contact, /api/otp, /api/fit (phases 5–6)
scripts/         build-time scripts, e.g. PDF generation (phase 4)
```

`resumes/` and `certificates/` hold private source material and are git-ignored. They are never
published.

## Roadmap

1. Clean up the legacy site and scaffold Astro.
2. `resume.json` and the static sections.
3. Interactive terminal and scroll animations.
4. Resume PDF generated from `resume.json`.
5. Contact form with Cloudflare Turnstile.
6. Fit check: email verification (OTP), rate limits and Claude scoring.
7. Privacy-friendly analytics and a private dashboard behind Cloudflare Access.

## Deployment

Cloudflare Pages project `gcamou-io`, connected to this repository through the Cloudflare GitHub app:

- Build command: `npm run build`
- Output directory: `dist`
- Environment variable (Production and Preview): `NODE_VERSION=24.16.0`
- Production branch: `master` → `gcamou-io.pages.dev`
- Every other branch gets a preview at `<branch>.gcamou-io.pages.dev`
- Custom domain: `gcamou.io` (DNS on Cloudflare; mail stays on Google Workspace)

The legacy site on `master` is still served by GitHub Pages through the root `CNAME` file. Keep it
until the Cloudflare Pages deployment is live and DNS points to Cloudflare, then remove `CNAME` and
disable GitHub Pages.
