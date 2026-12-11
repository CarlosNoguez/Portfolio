import { test, expect, type Page } from '@playwright/test';

/*
 * Direction A design tokens. Bare worlds ([data-world][data-injected]) are
 * injected into the home to check the tokens alone; the real EightWorld and
 * SeboxWorld are checked at the end of this file.
 */

const contrastScript = () => {
  const toRgb = (c: string): number[] => {
    const probe = document.createElement('canvas').getContext('2d')!;
    probe.fillStyle = '#000';
    probe.fillStyle = c;
    probe.fillRect(0, 0, 1, 1);
    return [...probe.getImageData(0, 0, 1, 1).data.slice(0, 3)];
  };
  const lum = ([r, g, b]: number[]) => {
    const f = (v: number) => {
      const x = v / 255;
      return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  (window as any).__ratio = (a: string, b: string) => {
    const [x, y] = [lum(toRgb(a)), lum(toRgb(b))].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
};

async function injectWorlds(page: Page) {
  await page.evaluate(() => {
    for (const w of ['eight', 'sebox']) {
      const s = document.createElement('section');
      s.dataset.world = w;
      s.dataset.injected = '';
      s.innerHTML = `<h2>${w}</h2><p class="muted">muted text</p><a href="#">link</a>`;
      document.querySelector('main')!.append(s);
    }
  });
}

async function worldStyles(page: Page) {
  return page.evaluate(() =>
    ['eight', 'sebox'].map((w) => {
      const el = document.querySelector(`[data-world="${w}"][data-injected]`)!;
      const h = getComputedStyle(el.querySelector('h2')!);
      const cs = getComputedStyle(el);
      return { w, bg: cs.backgroundColor, color: cs.color, display: h.fontFamily };
    }),
  );
}

for (const theme of ['light', 'dark'] as const) {
  test(`shell text and focus ring meet contrast (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.addInitScript(contrastScript);
    await page.goto('/Portfolio/');
    const link = page.getByRole('link', { name: /español/i });
    await link.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    const r = await page.evaluate(() => {
      const body = getComputedStyle(document.body);
      const ring = getComputedStyle(document.activeElement!).outlineColor;
      const probe = document.createElement('p');
      probe.className = 'muted';
      document.body.append(probe);
      const muted = getComputedStyle(probe).color;
      const ratio = (window as any).__ratio;
      return { ink: ratio(body.color, body.backgroundColor), muted: ratio(muted, body.backgroundColor), ring: ratio(ring, body.backgroundColor) };
    });
    expect(r.ink).toBeGreaterThanOrEqual(7);
    expect(r.muted).toBeGreaterThanOrEqual(4.5);
    expect(r.ring).toBeGreaterThanOrEqual(3);
  });
}

test('shell uses Instrument Sans for body and headings', async ({ page }) => {
  await page.goto('/Portfolio/');
  const fams = await page.evaluate(() => [getComputedStyle(document.body).fontFamily, getComputedStyle(document.querySelector('h1')!).fontFamily]);
  for (const f of fams) expect(f).toMatch(/^"?Instrument Sans Variable/);
});

test('worlds keep their palette in both themes and swap the display face', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/Portfolio/');
  await injectWorlds(page);
  const light = await worldStyles(page);
  await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'));
  const dark = await worldStyles(page);
  expect(dark).toEqual(light);
  expect(light[0]).toMatchObject({ bg: 'rgb(243, 245, 244)', color: 'rgb(31, 45, 56)' });
  expect(light[0].display).toMatch(/^"?Fraunces Variable/);
  expect(light[1]).toMatchObject({ bg: 'rgb(3, 8, 15)', color: 'rgb(230, 238, 242)' });
  expect(light[1].display).toMatch(/^"?Manrope Variable/);
});

for (const theme of ['light', 'dark'] as const) {
  test(`focus ring and muted text inside each world meet contrast (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.addInitScript(contrastScript);
    await page.goto('/Portfolio/');
    await injectWorlds(page);
    for (const w of ['eight', 'sebox']) {
      const link = page.locator(`[data-world="${w}"][data-injected] a`);
      await link.focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
      const r = await link.evaluate((el) => {
        const world = el.closest('[data-world]')!;
        const ground = getComputedStyle(world).backgroundColor;
        const ratio = (window as any).__ratio;
        return {
          ring: ratio(getComputedStyle(el).outlineColor, ground),
          muted: ratio(getComputedStyle(world.querySelector('.muted')!).color, ground),
          link: ratio(getComputedStyle(el).color, ground),
        };
      });
      expect(r.ring, w).toBeGreaterThanOrEqual(3);
      expect(r.muted, w).toBeGreaterThanOrEqual(4.5);
      expect(r.link, w).toBeGreaterThanOrEqual(4.5);
    }
  });
}

/* ---------- The real worlds on the home ---------- */

for (const theme of ['light', 'dark'] as const) {
  test(`real worlds: text contrast and focus ring (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.addInitScript(contrastScript);
    for (const path of ['/Portfolio/', '/Portfolio/es/']) {
      await page.goto(path);
      for (const w of ['eight', 'sebox']) {
        const world = page.locator(`[data-world="${w}"]:not([data-injected])`);
        await expect(world).toHaveCount(1);
        // Every text element the world draws on its own ground.
        const text = await world.evaluate((root) => {
          const ground = getComputedStyle(root).backgroundColor;
          const ratio = (window as any).__ratio;
          // An opaque own background (Eight's pill) is the ground; a translucent
          // one (SeBox's pill tint) is measured against the world, the worst case
          // for light text on a tint over near-black.
          return [...root.querySelectorAll<HTMLElement>('[data-text]')].map((el) => {
            const bg = getComputedStyle(el).backgroundColor;
            return { what: el.dataset.text, ratio: ratio(getComputedStyle(el).color, bg.startsWith('rgb(') ? bg : ground) };
          });
        });
        expect(text.length, `${path} ${w}`).toBeGreaterThan(3);
        // The status pill against its own background composited over the world.
        const pill = await world.locator('.status').evaluate((el) => {
          const ratio = (window as any).__ratio;
          const nums = (c: string) => c.match(/[\d.]+/g)!.map(Number);
          const [r, g, b, a = 1] = nums(getComputedStyle(el).backgroundColor);
          const [R, G, B] = nums(getComputedStyle(el.closest('[data-world]')!).backgroundColor);
          const mix = (x: number, y: number) => Math.round(x * a + y * (1 - a));
          return ratio(getComputedStyle(el).color, `rgb(${mix(r, R)}, ${mix(g, G)}, ${mix(b, B)})`);
        });
        expect(pill, `${path} ${w} pill on its tint`).toBeGreaterThanOrEqual(4.5);
        for (const t of text) expect(t.ratio, `${path} ${w} ${t.what}`).toBeGreaterThanOrEqual(4.5);
        // Focus ring of every link and button in the world.
        const targets = world.locator('a, button');
        const n = await targets.count();
        expect(n).toBeGreaterThan(1);
        for (let i = 0; i < n; i++) {
          const el = targets.nth(i);
          if (!(await el.isVisible())) continue;
          await el.focus();
          const r = await el.evaluate((node) => {
            const root = node.closest('[data-world]')!;
            const ratio = (window as any).__ratio;
            const cs = getComputedStyle(node);
            return { style: cs.outlineStyle, ring: ratio(cs.outlineColor, getComputedStyle(root).backgroundColor) };
          });
          expect(r.style, `${path} ${w} #${i}`).not.toBe('none');
          expect(r.ring, `${path} ${w} #${i}`).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });
}
