// @ts-check
import { defineConfig } from 'astro/config';

// Static output; served by Cloudflare Pages. API routes live in /functions (Pages Functions).
export default defineConfig({
  site: 'https://gcamou.io',
  trailingSlash: 'never',
});
