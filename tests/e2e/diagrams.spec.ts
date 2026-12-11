import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The architecture diagrams, as they render inside the real case studies.
const cases = [
  { project: 'eight', lang: 'en', path: '/Portfolio/work/eight/' },
  { project: 'eight', lang: 'es', path: '/Portfolio/es/work/eight/' },
  { project: 'sebox', lang: 'en', path: '/Portfolio/work/sebox/' },
  { project: 'sebox', lang: 'es', path: '/Portfolio/es/work/sebox/' },
] as const;
const figureOf = (c: (typeof cases)[number]) => `figure.arch[data-project="${c.project}"][lang="${c.lang}"]`;

test.describe('architecture diagrams', () => {
  test('diagrams render accessible svg', async ({ page }) => {
    for (const width of [1280, 375]) {
      await page.setViewportSize({ width, height: 900 });
      for (const c of cases) {
        await page.goto(c.path);
        const fig = page.locator(figureOf(c));
        await expect(fig, c.path).toHaveCount(1);
        await expect(fig.locator('figcaption')).not.toBeEmpty();
        // Exactly one variant is rendered (the other is display:none) at each width.
        const img = fig.getByRole('img');
        await expect(img).toHaveCount(1);
        const name = await img.evaluate((el) => {
          const ids = (el.getAttribute('aria-labelledby') ?? '').split(/\s+/).filter(Boolean);
          return ids.map((id) => document.getElementById(id)?.textContent ?? '').join(' ').trim();
        });
        expect(name.length).toBeGreaterThan(10);
        await expect(img).toHaveAccessibleName(name);
        expect(await img.locator('text').count()).toBeGreaterThanOrEqual(6);
      }
    }
  });

  test('labels are translated', async ({ page }) => {
    await page.goto('/Portfolio/work/sebox/');
    expect(await page.locator('figure.arch svg').first().textContent()).toContain('Test account');
    await page.goto('/Portfolio/es/work/sebox/');
    expect(await page.locator('figure.arch svg').first().textContent()).toContain('Cuenta de prueba');
  });

  test('draws once when scrolled into view', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 1280, height: 700 });
    await page.goto('/Portfolio/work/eight/');
    const fig = page.locator('figure.arch');
    await expect(fig).toHaveAttribute('data-armed', /.*/);
    await expect(fig).not.toHaveClass(/is-drawn/);
    await fig.scrollIntoViewIfNeeded();
    await expect(fig).toHaveClass(/is-drawn/);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(fig).toHaveClass(/is-drawn/);
  });

  test('a figure taller than a short viewport still draws', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 740, height: 360 });
    await page.goto('/Portfolio/work/sebox/');
    const fig = page.locator('figure.arch');
    await expect(fig).not.toHaveClass(/is-drawn/);
    const height = await fig.evaluate((el) => el.getBoundingClientRect().height);
    expect(height).toBeGreaterThan(360 * 2);
    await fig.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await expect(fig).toHaveClass(/is-drawn/);
  });

  test('ids are deterministic', async ({ page }) => {
    await page.goto('/Portfolio/es/work/sebox/');
    await expect(page.locator('#arch-sebox-es-wide-title')).toHaveCount(1);
    await page.goto('/Portfolio/work/eight/');
    await expect(page.locator('#arch-eight-en-narrow-desc')).toHaveCount(1);
  });

  test('reduced motion shows drawn state', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const c of cases) {
      await page.goto(c.path);
      await expect(page.locator(figureOf(c)), c.path).toHaveClass(/is-drawn/);
    }
  });

  test('visible without javascript', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/Portfolio/work/sebox/');
    const node = page.locator('figure.arch svg:visible .arch-node').first();
    await expect(node).toHaveCSS('opacity', '1');
    await ctx.close();
  });

  test('fits 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const c of cases) {
      await page.goto(c.path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, c.path).toBeLessThanOrEqual(0);
      const fig = page.locator(figureOf(c));
      const { scrollWidth, vw } = await fig.evaluate((el) => ({ scrollWidth: el.scrollWidth, vw: window.innerWidth }));
      expect(scrollWidth, c.path).toBeLessThanOrEqual(vw);
      // Smallest label still legible (>= 12px rendered).
      const minPx = await fig.locator('svg:visible').evaluate((svg) => {
        const s = svg as SVGSVGElement;
        const scale = s.getBoundingClientRect().width / s.viewBox.baseVal.width;
        const sizes = [...s.querySelectorAll('text')].map((t) => parseFloat(getComputedStyle(t).fontSize) * scale);
        return Math.min(...sizes);
      });
      expect(minPx, c.path).toBeGreaterThanOrEqual(12.5);
    }
  });

  test('re-initializes after a view transition', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 1280, height: 700 });
    await page.goto('/Portfolio/work/eight/');
    await page.locator('figure.arch').scrollIntoViewIfNeeded();
    await expect(page.locator('figure.arch')).toHaveClass(/is-drawn/);
    await page.evaluate(() => ((window as unknown as { __noReload: boolean }).__noReload = true));
    await page.locator('.case-next a[data-next="sebox"]').click();
    await expect(page).toHaveURL(/\/work\/sebox\/$/);
    // Same JS context: the router swapped the page instead of reloading it.
    expect(await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload)).toBe(true);
    const fig = page.locator('figure.arch[data-project="sebox"]');
    await expect(fig).not.toHaveClass(/is-drawn/);
    await fig.scrollIntoViewIfNeeded();
    await expect(fig).toHaveClass(/is-drawn/);
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`axe: no serious violations (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      for (const c of cases) {
        await page.goto(c.path);
        const { violations } = await new AxeBuilder({ page }).include('figure.arch').analyze();
        expect(
          violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? '')),
          c.path,
        ).toEqual([]);
      }
    });
  }
});
