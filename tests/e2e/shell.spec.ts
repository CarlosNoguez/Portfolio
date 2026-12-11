import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('site shell', () => {
  test('home renders in both langs', async ({ page }) => {
    await page.goto('/Portfolio/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.goto('/Portfolio/es/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  });

  test('language switch lands on the same page in the other language', async ({ page }) => {
    await page.goto('/Portfolio/');
    await page.getByRole('link', { name: /español/i }).click();
    await expect(page).toHaveURL(/\/Portfolio\/es\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await page.getByRole('link', { name: /english/i }).click();
    await expect(page).toHaveURL(/\/Portfolio\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('theme toggle persists', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/Portfolio/');
    const html = page.locator('html');
    await expect(html).not.toHaveAttribute('data-theme', 'dark');
    const toggle = page.locator('[data-theme-toggle]');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    // survives a client-side (View Transitions) navigation
    await page.getByRole('link', { name: /español/i }).click();
    await expect(page).toHaveURL(/\/Portfolio\/es\/$/);
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('[data-theme-toggle]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('dark preference is honoured without a stored choice', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/Portfolio/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('no horizontal scroll at 320', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const path of ['/Portfolio/', '/Portfolio/es/']) {
      await page.goto(path);
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth, path).toBeLessThanOrEqual(clientWidth);
    }
  });

  test('skip link focuses main', async ({ page }) => {
    await page.goto('/Portfolio/');
    await page.keyboard.press('Tab');
    const skip = page.locator('a.skip-link');
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('main#main')).toBeFocused();
  });

  test('footer exposes contact links and the CV', async ({ page }) => {
    // The home uses the compact footer (its contact section has the links);
    // every other page (the case studies) keeps the full one.
    await page.goto('/Portfolio/work/eight/');
    const footer = page.locator('footer');
    await expect(footer.locator('a[href="mailto:carlosrnoguez@gmail.com"]')).toHaveCount(1);
    await expect(footer.locator('a[href="https://www.linkedin.com/in/carlos-noguez/"]')).toHaveCount(1);
    await expect(footer.locator('a[href="https://github.com/CarlosNoguez"]')).toHaveCount(1);
    await expect(footer.locator('a[href="/Portfolio/Carlos_Noguez_Resume_2026.pdf"]')).toHaveCount(1);
    const cv = await page.request.get('/Portfolio/Carlos_Noguez_Resume_2026.pdf');
    expect(cv.status()).toBe(200);
  });
});

test.describe('shell quality', () => {
  test('theme bootstrap runs before any stylesheet (no flash)', async ({ request }) => {
    const html = await (await request.get('/Portfolio/')).text();
    const head = html.slice(0, html.indexOf('</head>'));
    const script = head.indexOf("localStorage.getItem('theme')");
    const firstSheet = head.search(/<link[^>]+rel="stylesheet"|<style/);
    expect(script).toBeGreaterThan(-1);
    expect(firstSheet === -1 || script < firstSheet).toBe(true);
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`axe: no serious or critical violations (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      for (const path of ['/Portfolio/', '/Portfolio/es/']) {
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page }).analyze();
        const serious = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        expect(serious.map((v) => `${v.id}: ${v.help}`), path).toEqual([]);
      }
    });
  }

  test('missing URLs get the site 404 with links home in EN and ES', async ({ page }) => {
    const res = await page.goto('/Portfolio/does-not-exist/');
    expect(res?.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText('Page not found');
    await expect(page.locator('a[data-home="en"]')).toHaveAttribute('href', '/Portfolio/');
    await expect(page.locator('a[data-home="es"]')).toHaveAttribute('href', '/Portfolio/es/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    // styles load under the base even though the URL is deep
    const font = await page.locator('h1').evaluate((el) => getComputedStyle(el).fontFamily);
    expect(font).toMatch(/Instrument Sans/i);
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
