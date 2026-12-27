import { test, expect, type Page } from '@playwright/test';
const EN = '/Portfolio/';
const scaleOf = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => getComputedStyle(el).scale);
const PRESSABLE = ['.hero__cta', '.site-nav__cv', '.theme-toggle', '.eight-cta', '.sebox-cta', '.sebox .demo__switch button', '[data-copy-email]'];

test.describe('press', () => {
  test.beforeEach(async ({ page }) => {
    // A pressed link must not turn into a native drag.
    await page.addInitScript(() => addEventListener('dragstart', (e) => e.preventDefault(), true));
  });

  test('controls shrink while pressed and recover', async ({ page }) => {
    await page.goto(EN);
    for (const sel of PRESSABLE) {
      await page.locator(sel).first().scrollIntoViewIfNeeded();
      await page.locator(sel).first().hover();
      await page.mouse.down();
      await expect.poll(() => scaleOf(page, sel), { message: sel }).toBe('0.96');
      await page.mouse.move(0, 0);
      await page.mouse.up();
      await expect.poll(() => scaleOf(page, sel), { message: sel }).toMatch(/^(none|1)$/);
    }
  });

  test('no shrink under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(EN);
    await page.locator('.hero__cta').hover();
    await page.mouse.down();
    await page.waitForTimeout(100);
    expect(await scaleOf(page, '.hero__cta')).toMatch(/^(none|1)$/);
    await page.mouse.move(0, 0);
    await page.mouse.up();
  });
});

test.describe('copy email', () => {
  test('copies, confirms, and resets', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(EN);
    const btn = page.locator('[data-copy-email]');
    await btn.click();
    await expect(btn).toHaveAttribute('data-state', 'copied');
    await expect(btn.locator('[data-for="copied"]')).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('carlosrnoguez@gmail.com');
    await expect(btn).toHaveAttribute('data-state', 'idle', { timeout: 3000 });
  });

  test('selects the address when the clipboard is refused', async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('no')) } }),
    );
    await page.goto(EN);
    const btn = page.locator('[data-copy-email]');
    await btn.click();
    await expect(btn).toHaveAttribute('data-state', 'failed');
    await expect(btn.locator('[data-for="copied"]')).toBeHidden();
    await expect(page.locator('[data-copy-status]')).toHaveText('Email selected, copy it');
    expect(await page.evaluate(() => getSelection()!.toString())).toBe('carlosrnoguez@gmail.com');
  });

  test('works after leaving and coming back', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(EN);
    await page.locator('.eight-cta').click();
    await page.locator('.case-back a').click();
    await expect(page).toHaveURL(/\/Portfolio\/$/);
    await page.locator('[data-copy-email]').click();
    await expect(page.locator('[data-copy-email]')).toHaveAttribute('data-state', 'copied');
  });
});

test('language thumb sits under the current language on both pages', async ({ page }) => {
  await page.goto(EN);
  const under = () =>
    page.evaluate(() => {
      const c = (s: string) => {
        const r = document.querySelector(s)!.getBoundingClientRect();
        return r.left + r.width / 2;
      };
      return Math.abs(c('[data-lang-thumb]') - c('.lang-switch [aria-current]'));
    });
  await expect(page.locator('.lang-switch [aria-current]')).toHaveText('EN');
  expect(await under()).toBeLessThan(2);
  await page.getByRole('link', { name: /español/i }).click();
  await expect(page).toHaveURL(/\/es\/$/);
  await expect(page.locator('.lang-switch [aria-current]')).toHaveText('ES');
  expect(await under()).toBeLessThan(2);
});

interface VTAnim { pseudo: string; duration: number }
/** Records every ::view-transition-* animation of the next navigation. */
const recordVT = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { __vt?: { pseudo: string; duration: number }[] };
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = ((arg: Parameters<typeof start>[0]) => {
      const t = start(arg);
      t.ready
        .then(() => {
          w.__vt = document.getAnimations().flatMap((a) => {
            const pseudo = (a.effect as KeyframeEffect | null)?.pseudoElement ?? '';
            return pseudo.startsWith('::view-transition')
              ? [{ pseudo, duration: Number(a.effect!.getTiming().duration) }]
              : [];
          });
        })
        .catch(() => (w.__vt = []));
      return t;
    }) as typeof document.startViewTransition;
  });
const vt = (page: Page) =>
  page.waitForFunction(() => (window as unknown as { __vt?: VTAnim[] }).__vt).then((h) => h.jsonValue() as Promise<VTAnim[]>);

test('home → SeBox: the window travels with the title', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto(EN);
  await page.locator('.sebox__window-frame').scrollIntoViewIfNeeded();
  await recordVT(page);
  await page.locator('[data-world="sebox"] .sebox-cta').first().evaluate((a: HTMLElement) => a.click());
  const groups = (await vt(page)).map((a) => a.pseudo);
  expect(groups).toContain('::view-transition-group(shot-sebox)');
  expect(groups.some((g) => g.includes('shot-eight'))).toBe(false);
});

test('case → home: no shot flies back', async ({ page }) => {
  await page.goto('/Portfolio/work/sebox/');
  await recordVT(page);
  await page.locator('.case-back a').click();
  expect((await vt(page)).some((a) => a.pseudo.includes('shot-'))).toBe(false);
});

test('reduced motion: only a short page fade', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(EN);
  await recordVT(page);
  await page.getByRole('link', { name: /español/i }).click();
  const real = (await vt(page)).filter((a) => a.duration > 1);
  expect(real.length).toBeGreaterThan(0);
  for (const a of real) {
    expect(a.pseudo).toMatch(/^::view-transition-(old|new)\(root\)$/);
    expect(a.duration).toBeLessThanOrEqual(150);
  }
});

test('experience rows animate and reverse without interpolate-size', async ({ page }) => {
  await page.addInitScript(() => {
    const real = CSS.supports.bind(CSS);
    CSS.supports = ((...a: [string, string?]) =>
      a[0].includes('interpolate-size') ? false : (real as (...x: unknown[]) => boolean)(...a)) as typeof CSS.supports;
  });
  await page.goto(EN);
  const row = page.locator('#experience details').first();
  const summary = row.locator('summary');
  await summary.click();
  await page.waitForTimeout(80);
  await summary.click();
  await expect(row).toHaveAttribute('data-closing', '');
  await expect(row).toHaveAttribute('open', '');
  await expect(row).not.toHaveAttribute('open', '');
  await expect(row).not.toHaveAttribute('data-closing', '');
  expect(await row.evaluate((e) => e.getAttribute('style') ?? '')).toBe('');
});

test.describe('sebox', () => {
  const world = (page: Page) => page.locator('[data-world="sebox"]');
  const radio = (page: Page, name: string) => world(page).getByRole('radio', { name, exact: true });

  test('locking cuts the network; unlocking reviews, then reconnects', async ({ page }) => {
    await page.goto(EN);
    await expect(world(page)).toHaveAttribute('data-net', 'on');
    await radio(page, 'Lock').click();
    await expect(world(page)).toHaveAttribute('data-net', 'cut');
    await radio(page, 'Unlock').click();
    await expect(world(page)).toHaveAttribute('data-net', 'reviewing');
    await expect(world(page)).toHaveAttribute('data-net', 'on', { timeout: 4000 });
  });

  test('the last click wins', async ({ page }) => {
    await page.goto(EN);
    await radio(page, 'Lock').click();
    await radio(page, 'Unlock').click();
    await radio(page, 'Lock').click();
    await page.waitForTimeout(3000);
    await expect(world(page)).toHaveAttribute('data-net', 'cut');
  });

  test('spotlight follows the mouse, not under reduced motion', async ({ page }) => {
    const mx = () => world(page).evaluate((e) => (e as HTMLElement).style.getPropertyValue('--mx'));
    await page.goto(EN);
    await world(page).hover();
    await expect.poll(mx).toMatch(/px$/);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(EN);
    await world(page).hover();
    await page.waitForTimeout(150);
    expect(await mx()).toBe('');
  });
});

test('the language thumb slides on a language change and only then', async ({ page }) => {
  await page.goto(EN);
  await recordVT(page);
  await page.getByRole('link', { name: /español/i }).click();
  expect((await vt(page)).map((a) => a.pseudo)).toContain('::view-transition-group(lang-thumb)');
  await expect(page.locator('html')).not.toHaveAttribute('data-lang-swap');

  await page.goto(EN);
  await page.locator('.sebox__window-frame').scrollIntoViewIfNeeded();
  await recordVT(page);
  await page.locator('[data-world="sebox"] .sebox-cta').first().evaluate((a: HTMLElement) => a.click());
  expect((await vt(page)).some((a) => a.pseudo.includes('lang-'))).toBe(false);
});

test('the ownership line keeps a token travelling', async ({ page }) => {
  await page.goto(EN);
  const x = () =>
    page.locator('[data-ownership="hero"] .own__list').evaluate((e) => {
      const a = document.getAnimations().find((n) => (n as CSSAnimation).animationName === 'own-loop-travel');
      a!.pause();
      const read = (ms: number) => {
        a!.currentTime = Number(a!.effect!.getTiming().delay) + ms;
        return parseFloat(getComputedStyle(e, '::after').translate) / e.clientWidth;
      };
      return [read(0), read(4999), a!.effect!.getTiming().iterations];
    });
  const [start, end, times] = await x();
  expect(start).toBeCloseTo(1 / 14, 2);
  expect(end).toBeCloseTo(13 / 14, 2);
  expect(times).toBe(Infinity);
});

test.describe('dot field', () => {
  const ink = (page: Page) =>
    page.locator('[data-field-canvas]').evaluate((c: HTMLCanvasElement) => {
      const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      let sum = 0;
      for (let i = 3; i < d.length; i += 4) sum += d[i];
      return sum;
    });

  test('fills the sides on wide screens and answers the mouse', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(EN);
    await page.locator('#how-i-work').scrollIntoViewIfNeeded();
    await expect.poll(() => ink(page)).toBeGreaterThan(0);
    await expect(page.locator('[data-field]')).toHaveAttribute('data-running', '');
    await page.mouse.move(60, 450);
    await expect(page.locator('[data-field]')).toHaveAttribute('data-near', '');
    await page.evaluate(() => scrollTo(0, 0));
    await expect(page.locator('[data-field]')).not.toHaveAttribute('data-running', '');
  });

  test('is still under reduced motion and absent on phones', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(EN);
    await page.locator('#how-i-work').scrollIntoViewIfNeeded();
    await expect.poll(() => ink(page)).toBeGreaterThan(0);
    const before = await ink(page);
    await page.mouse.move(60, 450);
    await page.waitForTimeout(300);
    expect(await ink(page)).toBe(before);
    await expect(page.locator('[data-field]')).not.toHaveAttribute('data-running', '');
    await page.setViewportSize({ width: 375, height: 700 });
    await expect(page.locator('[data-field-canvas]')).toBeHidden();
  });

  test('a hovered row lights up from edge to edge', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(EN);
    const row = page.locator('.how__item').nth(1);
    await row.hover();
    await expect.poll(() => row.evaluate((e) => getComputedStyle(e, '::before').scale)).toBe('1');
    expect(await row.evaluate((e) => parseFloat(getComputedStyle(e, '::before').width))).toBeGreaterThanOrEqual(1425);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
});

test('sebox demo: locks itself once, red dots loop, unlocking discards the bad line', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EN);
  const world = page.locator('[data-world="sebox"]');
  const demo = world.locator('[data-sebox-demo]');
  await demo.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await expect(world).toHaveAttribute('data-net', 'cut', { timeout: 4000 });
  const threat = demo.locator('.net__threat').first();
  expect(await threat.evaluate((e) => e.getAnimations().map((a) => a.effect!.getTiming().iterations))).toEqual([Infinity]);
  // It never gets past the padlock (x = 165 in the drawing).
  const far = await threat.evaluate((e) => {
    const a = e.getAnimations()[0];
    a.pause();
    let max = 0;
    for (let t = 0; t <= 2200; t += 20) {
      a.currentTime = 300 + t;
      max = Math.max(max, parseFloat(getComputedStyle(e).translate) || 0);
    }
    return 44 + max + 4;
  });
  expect(far).toBeLessThanOrEqual(165);
  await demo.getByRole('radio', { name: 'Unlock', exact: true }).click();
  await expect(world).toHaveAttribute('data-net', 'on', { timeout: 4000 });
  const scales = await demo.locator('.review__bar').evaluateAll((b) => b.map((x) => getComputedStyle(x).scale));
  expect(scales).toEqual(['none', 'none', '0 1']);
  await page.waitForTimeout(1500);
  await expect(world, 'does not lock itself again').toHaveAttribute('data-net', 'on');
});

test('eight demo: a minute per second, one line is stopped, switching sides restarts', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(EN);
  const demo = page.locator('[data-eight-demo]').first();
  const time = demo.locator('[data-time]');
  await expect(time).toHaveText('8:00');
  await demo.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await expect(time).toHaveText('3:00', { timeout: 8000 });
  await expect(demo.locator('[data-blocked]')).toHaveCount(1);
  await expect(demo.locator('[data-blocked]')).toHaveAttribute('data-checked', '');
  await demo.getByRole('radio', { name: 'Listen' }).click();
  await expect(time).toHaveText('8:00');
  await expect(demo).toHaveAttribute('data-role', 'listen');
  await expect(demo.locator('[data-switch-note]')).toContainText('You listen');
  await page.keyboard.press('ArrowLeft');
  await expect(demo).toHaveAttribute('data-role', 'talk');
  await expect(demo).toHaveAttribute('data-met', '', { timeout: 12000 });
});

test('eight demo rests on the finished chat under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(EN);
  const demo = page.locator('[data-eight-demo]').first();
  await demo.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1300);
  await expect(demo.locator('[data-time]')).toHaveText('8:00');
  expect(await demo.locator('.line').evaluateAll((l) => l.map((x) => getComputedStyle(x).opacity))).toEqual(Array(5).fill('1'));
});

test('both worlds share one guide: copy starts at the left, on the home and in the case studies', async ({ page }) => {
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    const left = async (sel: string) => (await page.locator(sel).first().boundingBox())!.x;
    await page.goto(EN);
    for (const part of ['brand', 'headline', 'lede', 'facts', 'actions'])
      expect(await left(`.sebox__${part}`), `${part} ${width}`).toBeCloseTo(await left(`.eight__${part}`), 0);
    await page.goto('/Portfolio/work/eight/');
    const eight = await left('.case-back a');
    await page.goto('/Portfolio/work/sebox/');
    expect(await left('.case-back a')).toBeCloseTo(eight, 0);
  }
});

test('case index: a click travels to the section, in page order', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const slug of ['eight', 'sebox']) {
    await page.goto(`/Portfolio/work/${slug}/`);
    const links = page.locator('[data-ownership="index"] a');
    let last = -1;
    for (let i = 0; i < 10; i++) {
      await links.nth(i).click();
      await expect(links.nth(i)).toHaveAttribute('aria-current', 'location');
      await expect.poll(() => page.evaluate(() => document.documentElement.style.scrollBehavior)).toBe('');
      const id = await links.nth(i).evaluate((a: HTMLAnchorElement) => decodeURIComponent(a.hash.slice(1)));
      await expect(page.locator(`h2[id="${id}"]`)).toBeInViewport();
      const y = await page.evaluate(() => scrollY);
      expect(y, `${slug} ${id}`).toBeGreaterThan(last);
      last = y;
    }
  }
});

test('demos stay inside the page on phones and tablets', async ({ page }) => {
  for (const width of [320, 375, 900]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ['/Portfolio/es/', '/Portfolio/es/work/eight/', '/Portfolio/es/work/sebox/']) {
      await page.goto(path);
      for (const box of await page.locator('[data-eight-demo], [data-sebox-demo]').evaluateAll((d) => d.map((e) => e.getBoundingClientRect().toJSON()))) {
        expect(box.left, `${path} ${width}`).toBeGreaterThanOrEqual(0);
        expect(box.right, `${path} ${width}`).toBeLessThanOrEqual(width);
      }
    }
  }
});
