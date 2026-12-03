/**
 * Render src/pages/print/resume.astro to public/resume.pdf.
 *
 * Usage: npm run pdf   (builds the site, serves dist/ with a tiny static server and prints with Chromium)
 * Fails if the resume spills past one page, so the PDF never silently grows.
 */
import { createServer, type Server } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const PORT = 4399;
const PRINT_URL = `http://127.0.0.1:${PORT}/print/resume`;
const OUT = new URL('../public/resume.pdf', import.meta.url);
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
};

/** Minimal static server for dist/: `/a/b` resolves to `/a/b.html`, then `/a/b/index.html`. */
function serveDist(port: number): Promise<Server> {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent((req.url ?? '/').split('?')[0])).replace(/^(\.\.[/\\])+/, '');
    const candidates = extname(path) ? [path] : [`${path}.html`, join(path, 'index.html')];
    for (const rel of candidates) {
      try {
        const body = await readFile(join(DIST, rel));
        res.writeHead(200, { 'content-type': TYPES[extname(rel)] ?? 'application/octet-stream' });
        res.end(body);
        return;
      } catch {
        // try next
      }
    }
    res.writeHead(404).end();
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}

async function waitForServer(url: string, timeoutMs = 20_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Preview server did not start at ${url}`);
}

function countPages(pdf: Buffer): number {
  return (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
}

async function main(): Promise<void> {
  const server = await serveDist(PORT);
  try {
    await waitForServer(PRINT_URL);
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      await page.goto(PRINT_URL, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);

      const overflow = await page.evaluate(() => {
        const main = document.querySelector('main');
        const aside = document.querySelector('aside');
        const over = (el: Element | null) => !!el && el.scrollHeight > el.clientHeight + 1;
        return over(main) || over(aside);
      });
      if (overflow) throw new Error('Resume content overflows one page. Trim resume.json or the print layout.');

      await page.pdf({ path: OUT.pathname, format: 'Letter', printBackground: true, preferCSSPageSize: true });
    } finally {
      await browser.close();
    }

    const pages = countPages(await readFile(OUT));
    if (pages !== 1) throw new Error(`Expected a 1-page PDF, got ${pages}.`);
    console.log(`✓ public/resume.pdf written (1 page)`);
  } finally {
    server.close();
  }
}

main().catch((err) => {
  console.error(`✗ ${err instanceof Error ? err.message : err}`);
  process.exitCode = 1;
});

