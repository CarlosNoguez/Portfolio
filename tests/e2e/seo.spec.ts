import { test, expect } from '@playwright/test';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const SITE = 'https://carlosnoguez.github.io';
const PAGES = [
  { path: '/Portfolio/', lang: 'en', alt: '/Portfolio/es/', og: '/Portfolio/og/home-en.png' },
  { path: '/Portfolio/es/', lang: 'es', alt: '/Portfolio/', og: '/Portfolio/og/home-es.png' },
  { path: '/Portfolio/work/eight/', lang: 'en', alt: '/Portfolio/es/work/eight/', og: '/Portfolio/og/eight-en.png' },
  { path: '/Portfolio/es/work/eight/', lang: 'es', alt: '/Portfolio/work/eight/', og: '/Portfolio/og/eight-es.png' },
  { path: '/Portfolio/work/sebox/', lang: 'en', alt: '/Portfolio/es/work/sebox/', og: '/Portfolio/og/sebox-en.png' },
  { path: '/Portfolio/es/work/sebox/', lang: 'es', alt: '/Portfolio/work/sebox/', og: '/Portfolio/og/sebox-es.png' },
] as const;

/** Reads a PNG's pixel size from its IHDR chunk. */
const pngSize = (buf: Buffer) => ({ width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) });

test.describe('seo', () => {
  for (const p of PAGES) {
    test(`meta, social card and alternates: ${p.path}`, async ({ page, request }) => {
      await page.goto(p.path);
      await expect(page).toHaveTitle(/Carlos Noguez/);
      const meta = (sel: string) => page.locator(sel).getAttribute('content');
      const description = await meta('meta[name="description"]');
      expect(description?.length ?? 0).toBeGreaterThan(50);
      expect(description!.length).toBeLessThanOrEqual(200);

      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', SITE + p.path);
      const other = p.lang === 'en' ? 'es' : 'en';
      await expect(page.locator(`link[rel="alternate"][hreflang="${p.lang}"]`)).toHaveAttribute('href', SITE + p.path);
      await expect(page.locator(`link[rel="alternate"][hreflang="${other}"]`)).toHaveAttribute('href', SITE + p.alt);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);

      expect(await meta('meta[property="og:image"]')).toBe(SITE + p.og);
      expect(await meta('meta[name="twitter:image"]')).toBe(SITE + p.og);
      expect(await meta('meta[name="twitter:card"]')).toBe('summary_large_image');
      expect(await meta('meta[property="og:image:width"]')).toBe('1200');
      expect(await meta('meta[property="og:image:height"]')).toBe('630');
      expect((await meta('meta[property="og:image:alt"]'))?.length ?? 0).toBeGreaterThan(10);
      expect(await meta('meta[property="og:title"]')).toBe(await page.title());

      const img = await request.get(p.og);
      expect(img.status(), p.og).toBe(200);
      expect(img.headers()['content-type']).toContain('image/png');
      expect(pngSize(await img.body())).toEqual({ width: 1200, height: 630 });
    });
  }

  test('titles and descriptions are unique per page', async ({ page }) => {
    const titles = { en: new Set<string>(), es: new Set<string>() };
    const descriptions = new Set<string>();
    for (const p of PAGES) {
      await page.goto(p.path);
      titles[p.lang].add(await page.title());
      descriptions.add((await page.locator('meta[name="description"]').getAttribute('content')) ?? '');
    }
    // Titles are brand names, shared by the two languages (hreflang pairs
    // them); within a language each page has its own.
    expect(titles.en.size).toBe(3);
    expect(titles.es.size).toBe(3);
    expect(descriptions.size).toBe(PAGES.length);
  });

  for (const path of ['/Portfolio/', '/Portfolio/es/']) {
    test(`home has a JSON-LD Person: ${path}`, async ({ page }) => {
      await page.goto(path);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      const person = blocks.map((b) => JSON.parse(b)).find((d) => d['@type'] === 'Person');
      expect(person).toBeTruthy();
      expect(person['@context']).toBe('https://schema.org');
      expect(person.name).toBe('Carlos Noguez');
      expect(person.jobTitle).toMatch(/Software Engineer/);
      expect(person.url).toBe(`${SITE}/Portfolio/`);
      expect(person.sameAs).toEqual(
        expect.arrayContaining(['https://www.linkedin.com/in/carlos-noguez/', 'https://github.com/CarlosNoguez']),
      );
      expect(person.address).toMatchObject({ '@type': 'PostalAddress', addressLocality: 'Córdoba', addressCountry: 'AR' });
    });
  }

  test('case studies carry no Person block', async ({ page }) => {
    await page.goto('/Portfolio/work/eight/');
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
  });

  test('sitemap lists the six pages and nothing from /dev/', async ({ request }) => {
    const index = await request.get('/Portfolio/sitemap-index.xml');
    expect(index.status()).toBe(200);
    const locs = [...(await index.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs.length).toBeGreaterThan(0);
    const urls: string[] = [];
    for (const loc of locs) {
      const res = await request.get(new URL(loc).pathname);
      expect(res.status(), loc).toBe(200);
      urls.push(...[...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
    }
    expect(urls.sort()).toEqual(PAGES.map((p) => SITE + p.path).sort());
    expect(urls.some((u) => u.includes('/dev/'))).toBe(false);
  });

  test('robots.txt allows crawling and points at the sitemap', async ({ request }) => {
    const res = await request.get('/Portfolio/robots.txt');
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toMatch(/User-agent: \*/);
    expect(body).not.toMatch(/Disallow: \/\s*$/m);
    expect(body).toContain(`Sitemap: ${SITE}/Portfolio/sitemap-index.xml`);
  });

  test('every internal link and asset in dist/ resolves to a file', () => {
    const dist = join(process.cwd(), 'dist');
    expect(existsSync(dist), 'run `npm run build` first').toBe(true);
    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
    const files = new Set(walk(dist).map((f) => '/' + relative(dist, f).split(sep).join('/')));
    const broken: string[] = [];
    for (const file of [...files].filter((f) => f.endsWith('.html'))) {
      const html = readFileSync(join(dist, file), 'utf8');
      for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
        if (!url.startsWith('/Portfolio/')) continue;
        const path = decodeURI(url.split(/[?#]/)[0]).replace(/^\/Portfolio/, '');
        const target = path.endsWith('/') ? `${path}index.html` : path;
        if (!files.has(target)) broken.push(`${file} → ${url}`);
      }
      for (const [, set] of html.matchAll(/srcset="([^"]+)"/g)) {
        for (const url of set.split(',').map((s) => s.trim().split(/\s+/)[0])) {
          if (url.startsWith('/Portfolio/') && !files.has(url.replace(/^\/Portfolio/, ''))) broken.push(`${file} → ${url}`);
        }
      }
    }
    expect(broken).toEqual([]);
  });
});
