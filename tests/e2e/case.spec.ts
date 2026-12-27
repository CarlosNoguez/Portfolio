import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const CASES = [
  { lang: 'en', slug: 'eight', path: '/Portfolio/work/eight/', title: 'Eight', status: 'Closed beta' },
  { lang: 'en', slug: 'sebox', path: '/Portfolio/work/sebox/', title: 'SeBox', status: 'Trial & Pro on request' },
  { lang: 'es', slug: 'eight', path: '/Portfolio/es/work/eight/', title: 'Eight', status: 'Beta cerrada' },
  { lang: 'es', slug: 'sebox', path: '/Portfolio/es/work/sebox/', title: 'SeBox', status: 'Prueba y Pro a pedido' },
] as const;

/** The case h1 is the world heading: brand name, then the tagline. */
const HEADING = {
  'en-eight': /^Eight:\s*8 minutes\.\s+Someone listens\.$/,
  'es-eight': /^Eight:\s*8 minutos\.\s+Alguien escucha\.$/,
  'en-sebox': /^SeBox:\s*Reversible containment for testing untrusted software on Windows\.$/,
  'es-sebox': /^SeBox:\s*Contención reversible para probar software dudoso en Windows\.$/,
} as const;
const heading = (lang: string, slug: string) => HEADING[`${lang}-${slug}` as keyof typeof HEADING];

const noHorizontalScroll = async (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

test.describe('case study pages', () => {
  test('both case studies render in both langs', async ({ page }) => {
    for (const c of CASES) {
      const res = await page.goto(c.path);
      expect(res?.status(), c.path).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', c.lang);
      const h1 = page.locator('h1');
      await expect(h1).toHaveCount(1);
      await expect(h1).toHaveText(heading(c.lang, c.slug));
      // the h1 lives in the project's world, and #case-title renders once
      await expect(page.locator(`.case-head [data-world="${c.slug}"] h1`)).toHaveCount(1);
      await expect(page.locator('#case-title')).toHaveCount(1);
      await expect(page.locator(`[data-project="${c.slug}"]`).first()).toBeVisible();
      await expect(page.locator('.case-glance dt').first()).toBeVisible();
      await expect(page.locator('.case-facts li')).toHaveCount(3);
      await expect(page.locator('.case-body h2')).toHaveCount(10);
      await expect(page.locator('.case-body table th').first()).toBeVisible();
      await expect(page.locator('[data-arch]')).toHaveCount(1);
      // no placeholder figures ship; Figure is kept only for real screenshots
      await expect(page.locator('.case-figure')).toHaveCount(0);
      await expect(page).toHaveTitle(`${c.title} — Carlos Noguez`);
      const desc = await page.locator('meta[name="description"]').getAttribute('content');
      expect(desc?.length).toBeGreaterThan(40);
      // hreflang points at the same case study in the other language
      const other = c.lang === 'en' ? 'es' : 'en';
      const alt = await page.locator(`link[rel="alternate"][hreflang="${other}"]`).getAttribute('href');
      expect(alt).toMatch(new RegExp(`/work/${c.slug}/$`));
      expect(alt?.includes('/es/')).toBe(other === 'es');
    }
  });

  test('lang switch keeps case study', async ({ page }) => {
    await page.goto('/Portfolio/work/sebox/');
    await page.getByRole('link', { name: /español/i }).click();
    await expect(page).toHaveURL(/\/Portfolio\/es\/work\/sebox\/$/);
    await expect(page.locator('h1')).toHaveText(heading('es', 'sebox'));
    await page.getByRole('link', { name: /english/i }).click();
    await expect(page).toHaveURL(/\/Portfolio\/work\/sebox\/$/);
  });

  test('eight shows disclaimer and closed beta', async ({ page }) => {
    await page.goto('/Portfolio/work/eight/');
    await expect(page.locator('.case-head .status')).toHaveText('Closed beta');
    await expect(page.locator('.case-head [data-text="disclaimer"]')).toHaveText('Not therapy or an emergency service.');
    await page.goto('/Portfolio/es/work/eight/');
    await expect(page.locator('.case-head .status')).toHaveText('Beta cerrada');
    await expect(page.locator('.case-head [data-text="disclaimer"]')).toHaveText('No es terapia ni un servicio de emergencia.');
  });

  test('sebox shows availability and the trial / Pro CTA', async ({ page }) => {
    await page.goto('/Portfolio/work/sebox/');
    await expect(page.locator('.case-head .status')).toHaveText('Trial & Pro on request');
    await expect(page.locator('[data-text="disclaimer"]')).toHaveCount(0);
    // the CTA lives in the world header only (the Status prose keeps its own mailto)
    await expect(page.locator('.case-head a[href^="mailto:"]')).toHaveCount(1);
    await expect(page.locator('.case-intro a[href^="mailto:"]')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Request a trial or Pro version (email)' })).toHaveAttribute(
      'href',
      'mailto:carlosrnoguez@gmail.com?subject=SeBox%20trial%20%2F%20Pro',
    );
    await page.goto('/Portfolio/es/work/sebox/');
    await expect(page.locator('.case-head .status')).toHaveText('Prueba y Pro a pedido');
    await expect(page.getByRole('link', { name: 'Pedir la versión de prueba o Pro (correo)' })).toHaveAttribute(
      'href',
      'mailto:carlosrnoguez@gmail.com?subject=SeBox%20prueba%20%2F%20Pro',
    );
  });

  test('case studies show recruiter facts and the website link', async ({ page }) => {
    const expected = {
      '/Portfolio/work/eight/': ['Solo, from idea to closed beta', 'https://carlosnoguez.github.io/eight-web/', 'Visit the website'],
      '/Portfolio/es/work/sebox/': ['22 versiones en 5 semanas', 'https://carlosnoguez.github.io/sebox-web/', 'Visitar el sitio'],
    } as const;
    for (const [path, [fact, url, label]] of Object.entries(expected)) {
      await page.goto(path);
      await expect(page.locator('.case-facts')).toContainText(fact);
      const site = page.locator(`.case-head a[href="${url}"]`);
      await expect(site).toHaveCount(1);
      await expect(site).toContainText(label);
      await expect(site).toHaveAttribute('target', '_blank');
      await expect(site).toHaveAttribute('rel', /noopener/);
    }
  });

  test('deep link reload works', async ({ page }) => {
    await page.goto('/Portfolio/es/work/sebox/');
    await page.reload();
    await expect(page.locator('h1')).toHaveText(heading('es', 'sebox'));
    // every internal link and asset keeps the base and the trailing slash
    const hrefs = await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    for (const h of hrefs) {
      expect(h, h).toMatch(/^\/Portfolio\//);
      if (!/\.(pdf|png|svg|xml)$/.test(h.split('#')[0])) expect(h.split('#')[0], h).toMatch(/\/$/);
    }
  });

  test('next case study and back to home', async ({ page }) => {
    await page.goto('/Portfolio/work/eight/');
    const next = page.locator('.case-next a[href="/Portfolio/work/sebox/"]');
    await expect(next).toContainText('Next case study');
    await expect(page.locator('.case-next a[href="/Portfolio/"]')).toHaveCount(1);
    await page.goto('/Portfolio/es/work/sebox/');
    await expect(page.locator('.case-next a[href="/Portfolio/es/work/eight/"]')).toContainText('Siguiente case study');
    // full footer on case studies
    await expect(page.locator('footer a[href^="mailto:"]')).toHaveCount(1);
  });

  test('section index links jump to sections and aria-current follows', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/Portfolio/work/eight/');
    const index = page.locator('[data-ownership="index"]');
    await expect(index).toBeVisible();
    const links = index.locator('a');
    await expect(links).toHaveCount(10);
    // every link targets an existing h2, in the order of the page
    const targets = await links.evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).hash.slice(1)));
    for (const id of targets) await expect(page.locator(`.case-body h2[id="${id}"]`)).toHaveCount(1);
    expect(targets).toEqual(await page.locator('.case-body h2').evaluateAll((hs) => hs.map((h) => h.id)));
    // rail stays in view while scrolling (sticky)
    await page.mouse.wheel(0, 3000);
    await page.waitForTimeout(200);
    await expect(index).toBeInViewport();

    const security = index.getByRole('link', { name: /^Security:/ });
    await security.click();
    const id = targets[6];
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`h2[id="${id}"]`)).toBeInViewport();
    await expect(security).toHaveAttribute('aria-current', 'location');
    await expect(index.locator('[aria-current]')).toHaveCount(1);

    const arch = index.getByRole('link', { name: /^Architecture:/ });
    await arch.click();
    await expect(arch).toHaveAttribute('aria-current', 'location');
    await expect(security).not.toHaveAttribute('aria-current', /.*/);

    // plain scrolling updates it too
    await page.locator(`h2[id="${targets[0]}"]`).evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await expect(index.getByRole('link', { name: /^Problem:/ })).toHaveAttribute('aria-current', 'location');
  });

  test('section index is a compact sticky bar on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 740 });
    await page.goto('/Portfolio/es/work/sebox/');
    const index = page.locator('[data-ownership="index"]');
    await page.locator('.case-body h2').nth(5).scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await expect(index).toBeInViewport();
    const box = await index.boundingBox();
    // right below the pinned row of section links
    const header = (await page.locator('[data-site-header]').boundingBox())!;
    expect(Math.abs(box!.y - (header.y + header.height))).toBeLessThan(3);
    expect(box!.y).toBeLessThan(60);
    expect(box!.height).toBeLessThan(80);
    expect(await noHorizontalScroll(page)).toBe(true);
  });

  test('mobile index bar fades its inline end only while more stages are hidden', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/Portfolio/work/eight/');
    const bar = page.locator('[data-ownership="index"]');
    await expect(bar).toHaveAttribute('data-more', '');
    expect(await bar.evaluate((el) => getComputedStyle(el).maskImage)).toContain('gradient');
    await bar.evaluate((el) => (el.scrollLeft = el.scrollWidth));
    await expect(bar).not.toHaveAttribute('data-more', /.*/);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(bar).not.toHaveAttribute('data-more', /.*/);
  });

  test('mobile: no doubled hairlines under the facts or the index bar', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/Portfolio/work/eight/');
    expect(await page.locator('.case-facts').evaluate((el) => getComputedStyle(el).borderBottomWidth)).toBe('0px');
    const first = page.locator('.case-body > h2').first();
    expect(await first.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe('0px');
    await page.setViewportSize({ width: 1440, height: 900 });
    expect(await first.evaluate((el) => getComputedStyle(el).borderTopWidth)).not.toBe('0px');
  });

  test('architecture drawing sits close under its heading', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const c of CASES) {
      await page.goto(c.path);
      const gap = await page.locator('figure.arch').evaluate((fig) => {
        const h = fig.previousElementSibling!;
        return fig.getBoundingClientRect().top - h.getBoundingClientRect().bottom;
      });
      expect(gap, c.path).toBeLessThanOrEqual(24);
    }
  });

  test('table scrolls within its container at 320', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    for (const c of CASES) {
      await page.goto(c.path);
      expect(await noHorizontalScroll(page), c.path).toBe(true);
      const wrap = page.locator('.case-body .table-scroll');
      await expect(wrap).toHaveCount(1);
      const dims = await wrap.evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth, w: el.getBoundingClientRect().width }));
      expect(dims.sw).toBeGreaterThan(dims.cw);
      expect(dims.w).toBeLessThanOrEqual(320);
      // header semantics kept
      await expect(wrap.locator('table thead th')).toHaveCount(3);
      expect(await wrap.locator('table').evaluate((t) => getComputedStyle(t).display)).toBe('table');
    }
  });

  test('diagram renders its wide layout at 1440', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const c of CASES) {
      await page.goto(c.path);
      const wide = page.locator('[data-arch] .arch-svg--wide');
      await expect(wide, c.path).toBeVisible();
      const fw = await page.locator('[data-arch]').evaluate((el) => el.getBoundingClientRect().width);
      expect(fw).toBeGreaterThanOrEqual(768);
    }
  });

  test('view transition: home project title morphs into the case heading', async ({ page }) => {
    await page.goto('/Portfolio/');
    const homeName = await page
      .locator('[data-project="eight"] h3')
      .first()
      .evaluate((el) => getComputedStyle(el).viewTransitionName);
    expect(homeName).toContain('project-eight');
    await page.evaluate(() => ((window as unknown as { __marker: number }).__marker = 1));
    await page.locator('[data-project="eight"] a[href="/Portfolio/work/eight/"]').click();
    await expect(page).toHaveURL(/\/work\/eight\/$/);
    await expect(page.locator('h1')).toHaveText(heading('en', 'eight'));
    // client-side navigation (same JS context), not a full load
    expect(await page.evaluate(() => (window as unknown as { __marker?: number }).__marker)).toBe(1);
    const caseName = await page.locator('h1').evaluate((el) => getComputedStyle(el).viewTransitionName);
    expect(caseName).toBe(homeName);
  });

  test('view transition names are unique per page and the h1 carries its project', async ({ page }) => {
    for (const c of CASES) {
      await page.goto(c.path);
      expect(await page.locator('h1').evaluate((el) => getComputedStyle(el).viewTransitionName), c.path).toBe(`project-${c.slug}`);
      const names = await page.evaluate(() =>
        [...document.querySelectorAll('*')].map((el) => getComputedStyle(el).viewTransitionName).filter((n) => n && n !== 'none'),
      );
      expect(new Set(names).size, `${c.path}: ${names.join(', ')}`).toBe(names.length);
    }
  });

  test('index: one nav label, link names name the destination heading', async ({ page }) => {
    for (const c of CASES) {
      await page.goto(c.path);
      const nav = page.locator('nav:has([data-ownership="index"])');
      await expect(nav).toHaveCount(1);
      await expect(nav).toHaveAttribute('aria-label', /.+/);
      await expect(nav.locator('[aria-label]')).toHaveCount(0);
      const links = nav.locator('a');
      const n = await links.count();
      for (let i = 0; i < n; i++) {
        const a = links.nth(i);
        const id = await a.evaluate((el) => decodeURIComponent((el as HTMLAnchorElement).hash.slice(1)));
        const h2 = (await page.locator(`h2[id="${id}"]`).innerText()).trim();
        const name = await a.evaluate((el) => (el.textContent ?? '').replace(/\s+/g, ' ').trim());
        expect(name.endsWith(h2), `${c.path}: "${name}" should end with "${h2}"`).toBe(true);
      }
    }
  });

  test('index: the current link has a non-colour cue', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/Portfolio/work/eight/');
    const index = page.locator('[data-ownership="index"]');
    const security = index.getByRole('link', { name: /^Security:/ });
    const problem = index.getByRole('link', { name: /^Problem:/ });
    await security.click();
    await expect(security).toHaveAttribute('aria-current', 'location');
    const cue = (l: typeof security) =>
      l.evaluate((el) => {
        const s = getComputedStyle(el);
        return { weight: Number(s.fontWeight), line: s.textDecorationLine };
      });
    const on = await cue(security);
    const off = await cue(problem);
    expect(on.weight).toBeGreaterThan(off.weight);
    expect(on.line).toContain('underline');
    expect(off.line).not.toContain('underline');
  });

  test('index: the end of an earlier scroll does not drop the clicked section', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/Portfolio/work/eight/');
    const security = page.locator('[data-ownership="index"]').getByRole('link', { name: /^Security:/ });
    await security.scrollIntoViewIfNeeded();
    // the click, the late scrollend and the check share one task: no race
    const kept = await security.evaluate((a: HTMLAnchorElement) => {
      a.click();
      a.getBoundingClientRect(); // layout: the smooth scroll starts here
      dispatchEvent(new Event('scrollend'));
      return a.getAttribute('aria-current');
    });
    expect(kept).toBe('location');
    await expect(page.locator('.case-body h2').nth(6)).toBeInViewport();
    await expect(security).toHaveAttribute('aria-current', 'location');
  });

  test('index: a deep link highlights its section on load', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const index = page.locator('[data-ownership="index"]');
    for (const path of ['/Portfolio/work/eight/', '/Portfolio/es/work/sebox/']) {
      await page.goto(path);
      const hash = await index.locator('a').nth(5).evaluate((a) => (a as HTMLAnchorElement).hash);
      await page.goto('/Portfolio/');
      await page.goto(`${path}${hash}`);
      await expect(index.locator('a').nth(5), `${path}${hash}`).toHaveAttribute('aria-current', 'location');
      await expect(index.locator('[aria-current]')).toHaveCount(1);
    }
  });

  test('index: a non-ASCII hash typed as-is still deep-links', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/Portfolio/es/work/eight/#la-solución');
    const index = page.locator('[data-ownership="index"]');
    await expect(index.locator('a[aria-current="location"]')).toHaveAttribute('href', '#la-solución');
  });

  test('index: a malformed hash does not break the page', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/Portfolio/es/work/eight/#100%');
    await page.locator('#la-solución').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-ownership="index"] a[aria-current="location"]')).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test('the case world is not a second landmark named by the h1', async ({ page }) => {
    for (const c of CASES) {
      await page.goto(c.path);
      await expect(page.locator('[aria-labelledby="case-title"]'), c.path).toHaveCount(1);
      await expect(page.locator('article[aria-labelledby="case-title"]'), c.path).toHaveCount(1);
    }
  });

  test('decisions table is a focusable region only when it overflows', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/Portfolio/work/eight/');
    const wrap = page.locator('.case-body .table-scroll');
    await expect(wrap).not.toHaveAttribute('tabindex', /.*/);
    await expect(wrap).not.toHaveAttribute('role', /.*/);
    await page.setViewportSize({ width: 375, height: 800 });
    await expect(wrap).toHaveAttribute('tabindex', '0');
    await expect(wrap).toHaveAttribute('role', 'region');
    await expect(wrap).toHaveAttribute('aria-label', 'Key decisions');
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(wrap).not.toHaveAttribute('tabindex', /.*/);
  });

  test('sebox status lists the legal entity, with matching headings', async ({ page }) => {
    await page.goto('/Portfolio/work/sebox/');
    await expect(page.locator('.case-body')).toContainText('Being finalized.');
    await expect(page.locator('.case-body li', { hasText: /legal entity/i })).toHaveCount(1);
    await page.goto('/Portfolio/es/work/sebox/');
    await expect(page.locator('.case-body')).toContainText('En proceso de cierre.');
    await expect(page.locator('.case-body li', { hasText: /titular legal/i })).toHaveCount(1);
  });

  test('next case study is a card in the next world', async ({ page }) => {
    await page.goto('/Portfolio/work/eight/');
    const card = page.locator('.case-next a[href="/Portfolio/work/sebox/"]');
    await expect(card).toHaveAttribute('data-world', 'sebox');
    await page.goto('/Portfolio/work/sebox/');
    await expect(page.locator('.case-next a[href="/Portfolio/work/eight/"]')).toHaveAttribute('data-world', 'eight');
  });

  test('case world images load eagerly', async ({ page }) => {
    for (const c of CASES) {
      await page.goto(c.path);
      const lazy = await page.locator('.case-head img[loading="lazy"]').count();
      expect(lazy, c.path).toBe(0);
    }
  });

  test('case pages ship no placeholder figures', async ({ page }) => {
    for (const c of CASES) {
      await page.goto(c.path);
      await expect(page.locator('[data-placeholder]'), c.path).toHaveCount(0);
      await expect(page.locator('.case-body'), c.path).not.toContainText(/Screenshot coming soon|Captura pendiente/);
    }
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`axe clean (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      for (const c of CASES) {
        await page.goto(c.path);
        const results = await new AxeBuilder({ page }).analyze();
        const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        expect(
          bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
          `${c.path} ${theme}`,
        ).toEqual([]);
      }
    });
  }
});

test.describe('case study without javascript', () => {
  test.use({ javaScriptEnabled: false });
  test('all text readable, diagram complete', async ({ page }) => {
    await page.goto('/Portfolio/work/sebox/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('.case-head img').first()).toBeVisible();
    await expect(page.locator('.case-glance dt').first()).toBeVisible();
    // without JS the table keeps its labelled, focusable scroll box
    await expect(page.locator('.table-scroll')).toHaveAttribute('tabindex', '0');
    await expect(page.locator('.case-body h2').last()).toBeVisible();
    await expect(page.locator('[data-arch] svg').first()).toBeVisible();
    await expect(page.locator('.case-body table')).toBeVisible();
  });
});

/**
 * Records which `project-*` view-transition groups animate during the next
 * client-side navigation.
 */
const recordMorphs = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { __morphs?: string[] };
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = ((arg: Parameters<typeof start>[0]) => {
      const vt = start(arg);
      vt.ready
        .then(() => {
          w.__morphs = [
            ...new Set(
              document
                .getAnimations()
                .map((a) => (a.effect as KeyframeEffect | null)?.pseudoElement ?? '')
                .map((p) => p.match(/^::view-transition-group\((project-[a-z]+)\)$/)?.[1])
                .filter((n): n is string => !!n),
            ),
          ];
        })
        .catch(() => (w.__morphs = ['<skipped>']));
      return vt;
    }) as typeof document.startViewTransition;
  });
const morphs = (page: Page) =>
  page.waitForFunction(() => (window as unknown as { __morphs?: string[] }).__morphs).then((h) => h.jsonValue());

test.describe('view transition pairing', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 1440, height: 900 });
  });

  test('home → SeBox: only the SeBox title morphs', async ({ page }) => {
    await page.goto('/Portfolio/');
    const link = page.locator('[data-world="sebox"] a[href="/Portfolio/work/sebox/"]').first();
    await link.scrollIntoViewIfNeeded();
    await recordMorphs(page);
    await link.click();
    expect(await morphs(page)).toEqual(['project-sebox']);
    await expect(page).toHaveURL(/\/work\/sebox\/$/);
  });

  test('home → Eight: only the Eight title morphs', async ({ page }) => {
    await page.goto('/Portfolio/');
    const link = page.locator('[data-world="eight"] a[href="/Portfolio/work/eight/"]').first();
    await link.scrollIntoViewIfNeeded();
    await recordMorphs(page);
    await link.click();
    expect(await morphs(page)).toEqual(['project-eight']);
  });

  test('Eight case → next card → SeBox: only the card title morphs', async ({ page }) => {
    await page.goto('/Portfolio/work/eight/');
    const card = page.locator('.case-next a[data-next="sebox"]');
    await card.scrollIntoViewIfNeeded();
    await recordMorphs(page);
    await card.click();
    expect(await morphs(page)).toEqual(['project-sebox']);
    await expect(page.locator('h1')).toHaveText(heading('en', 'sebox'));
  });

  test('case → back to home: nothing morphs into an offscreen heading', async ({ page }) => {
    await page.goto('/Portfolio/work/sebox/');
    await recordMorphs(page);
    await page.locator('.case-back a').click();
    expect(await morphs(page)).toEqual([]);
    await expect(page).toHaveURL(/\/Portfolio\/$/);
  });
});
