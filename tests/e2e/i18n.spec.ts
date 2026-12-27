import { test, expect, type Page } from '@playwright/test';
import { altLangPath, assetPath, getLangFromPath, localizedPath, t, ui } from '../../src/i18n/ui';

test.describe('i18n helpers', () => {
  test('localizedPath adds base, language and trailing slash', () => {
    expect(localizedPath('es', '/work/eight/')).toBe('/Portfolio/es/work/eight/');
    expect(localizedPath('en', '/work/eight/')).toBe('/Portfolio/work/eight/');
    expect(localizedPath('en', '/')).toBe('/Portfolio/');
    expect(localizedPath('es', '/')).toBe('/Portfolio/es/');
    expect(localizedPath('en', 'work/sebox')).toBe('/Portfolio/work/sebox/');
    expect(localizedPath('en', '/#contact')).toBe('/Portfolio/#contact');
    expect(localizedPath('es', '/work/eight/#decisions')).toBe('/Portfolio/es/work/eight/#decisions');
  });

  test('altLangPath returns the same page in the other language', () => {
    expect(altLangPath('/Portfolio/')).toBe('/Portfolio/es/');
    expect(altLangPath('/Portfolio/es/')).toBe('/Portfolio/');
    expect(altLangPath('/Portfolio/es')).toBe('/Portfolio/');
    expect(altLangPath('/Portfolio/work/sebox/')).toBe('/Portfolio/es/work/sebox/');
    expect(altLangPath('/Portfolio/es/work/sebox/')).toBe('/Portfolio/work/sebox/');
    expect(altLangPath('/Portfolio/estudio/')).toBe('/Portfolio/es/estudio/');
  });

  test('getLangFromPath, assetPath, t', () => {
    expect(getLangFromPath('/Portfolio/es/work/eight/')).toBe('es');
    expect(getLangFromPath('/Portfolio/work/eight/')).toBe('en');
    expect(assetPath('/Carlos_Noguez_Resume_2026.pdf')).toBe('/Portfolio/Carlos_Noguez_Resume_2026.pdf');
    expect(t('es')).toBe(ui.es);
    expect(Object.keys(ui.en).sort()).toEqual(Object.keys(ui.es).sort());
  });
});

test.describe('changing the language keeps the reading place', () => {
  // where a block sits relative to the bottom of the header
  const gap = (page: Page, sel: string, n = 0) =>
    page.evaluate(
      ([s, i]) => {
        const bar = document.querySelector('[data-site-header]')!.getBoundingClientRect().bottom;
        return document.querySelectorAll(s as string)[i as number].getBoundingClientRect().top - bar;
      },
      [sel, n] as const,
    );
  const switchLang = async (page: Page, to: 'es' | 'en') => {
    // by script: on phones the switch is in the row that scrolls away
    await page.locator(`.lang-switch a[data-l="${to}"]`).evaluate((a: HTMLElement) => a.click());
    await expect(page.locator('html')).toHaveAttribute('lang', to);
    await expect(page.locator('html')).not.toHaveAttribute('data-lang-swap');
  };

  for (const width of [1440, 768, 375]) {
    test(`every section, there and back (${width})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const [path, sel] of [
        ['/Portfolio/', 'main :is(#projects, #ai, #how-i-work, #experience) h2'],
        ['/Portfolio/work/eight/', '.case-body > h2'],
        ['/Portfolio/work/sebox/', '.case-body > h2'],
      ] as const) {
        await page.goto(path);
        const count = await page.locator(sel).count();
        for (let i = 0; i < count - 1; i++) {
          await page.evaluate(
            ([s, n]) => document.querySelectorAll(s as string)[n as number].scrollIntoView({ behavior: 'instant' }),
            [sel, i] as const,
          );
          const before = await gap(page, sel, i);
          const from = await page.locator('html').getAttribute('lang');
          await switchLang(page, from === 'en' ? 'es' : 'en');
          expect(Math.abs((await gap(page, sel, i)) - before), `${path} ${from} ${i}`).toBeLessThan(3);
        }
      }
    });
  }

  test('open experience rows stay open and in place', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto('/Portfolio/es/');
    await page.locator('.xp__row summary').nth(1).click();
    await page.waitForTimeout(800);
    await page.locator('.xp__row').nth(3).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
    const before = await gap(page, '.xp__row', 3);
    await switchLang(page, 'en');
    await expect(page.locator('.xp__row').nth(1)).toHaveAttribute('open', '');
    expect(Math.abs((await gap(page, '.xp__row', 3)) - before)).toBeLessThan(3);
  });

  test('focusing the header does not move the page', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto('/Portfolio/');
    await page.evaluate(() => scrollTo(0, 1500));
    await page.evaluate(() => document.querySelector<HTMLElement>('.site-header__name')!.focus({ preventScroll: true }));
    for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
    await expect(page.locator('.site-header :focus')).toHaveCount(1);
    expect(await page.evaluate(() => scrollY)).toBe(1500);
  });

  test('other navigations still start at the top', async ({ page }) => {
    await page.goto('/Portfolio/');
    await page.locator('[data-world="sebox"] a[href$="/work/sebox/"]').first().click();
    await expect(page).toHaveURL(/work\/sebox\/$/);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  });
});
