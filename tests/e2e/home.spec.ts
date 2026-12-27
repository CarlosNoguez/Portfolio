import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const EN = '/Portfolio/';
const ES = '/Portfolio/es/';

const noHorizontalScroll = async (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

test.describe('home: hero', () => {
  test('hero has h1 with name, positioning, portrait and ownership line with 7 stages', async ({ page }) => {
    for (const [path, first, last, alt] of [
      [EN, 'Problem', 'Release', 'Portrait of Carlos Noguez'],
      [ES, 'Problema', 'Release', 'Retrato de Carlos Noguez'],
    ] as const) {
      await page.goto(path);
      const h1 = page.locator('h1');
      await expect(h1).toHaveCount(1);
      await expect(h1).toHaveText('Carlos Noguez');
      const hero = page.locator('[data-hero]');
      await expect(hero.getByText('Software Engineer', { exact: true })).toBeVisible();
      await expect(hero.getByText('Product & Forward Deployed', { exact: true })).toBeVisible();
      await expect(hero.getByRole('img', { name: alt })).toBeVisible();
      await expect(hero.locator('a[href="mailto:carlosrnoguez@gmail.com"]')).toHaveCount(1);
      await expect(hero).toContainText('Córdoba, Argentina');
      const line = page.locator('[data-ownership="hero"]');
      await expect(line).toHaveCount(1);
      const stages = line.locator('li');
      await expect(stages).toHaveCount(7);
      await expect(stages.first()).toHaveText(first);
      await expect(stages.last()).toHaveText(last);
    }
  });

  test('header has section links and a Download CV pill', async ({ page }) => {
    for (const [path, prefix, names] of [
      [EN, '/Portfolio/', ['Projects', 'Experience', 'Contact', 'Download CV (PDF)']],
      [ES, '/Portfolio/es/', ['Proyectos', 'Experiencia', 'Contacto', 'Descargar CV (PDF)']],
    ] as const) {
      await page.goto(path);
      const nav = page.locator('header nav').first();
      const hrefs = [`${prefix}#projects`, `${prefix}#experience`, `${prefix}#contact`, '/Portfolio/Carlos_Noguez_Resume_2026.pdf'];
      for (let i = 0; i < names.length; i++) {
        await expect(nav.getByRole('link', { name: names[i], exact: true })).toHaveAttribute('href', hrefs[i]);
      }
    }
    await page.goto(EN);
    for (const id of ['projects', 'experience', 'contact']) await expect(page.locator(`#${id}`)).toHaveCount(1);
  });

  for (const width of [1440, 768, 375, 320]) {
    test(`section links stay on screen and land below the bar (${width})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const path of [EN, ES]) {
        await page.goto(path);
        for (const id of ['contact', 'experience', 'ai', 'projects']) {
          const link = page.locator(`[data-site-header] a[href$="#${id}"]`);
          await expect(link).toBeInViewport({ ratio: 1 });
          await link.click();
          await expect(page).toHaveURL(new RegExp(`#${id}$`));
          await expect(page.locator(`#${id} h2`).first()).toBeInViewport();
          const bar = (await page.locator('[data-site-header]').boundingBox())!;
          const heading = (await page.locator(`#${id} h2`).first().boundingBox())!;
          expect(heading.y, `${path} ${id}`).toBeGreaterThanOrEqual(bar.y + bar.height);
        }
        expect(await noHorizontalScroll(page)).toBe(true);
      }
    });
  }

  test('AI step text uses the full width on large screens', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(ES);
    const width = (sel: string) => page.locator(sel).first().evaluate((e) => e.getBoundingClientRect().width);
    expect(await width('.ai__body')).toBeCloseTo(await width('.ai__foot'), 0);
  });

  for (const width of [1440, 375, 320]) {
    test(`ownership nodes sit on an equal grid and labels do not overlap (${width})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const path of [EN, ES]) {
        await page.goto(path);
        const geo = await page.locator('[data-ownership="hero"]').evaluate((root) => {
          const nodes = [...root.querySelectorAll('.own__node')].map((n) => n.getBoundingClientRect());
          const labels = [...root.querySelectorAll('.own__label')].map((n) => n.getBoundingClientRect());
          return {
            xs: nodes.map((r) => r.left + r.width / 2),
            ys: nodes.map((r) => r.top + r.height / 2),
            labels: labels.map((r) => ({ l: r.left, r: r.right, t: r.top, b: r.bottom })),
          };
        });
        expect(geo.xs).toHaveLength(7);
        const gaps = geo.xs.slice(1).map((x, i) => x - geo.xs[i]);
        expect(Math.min(...gaps), `${path} gaps ${gaps}`).toBeGreaterThan(20);
        expect(Math.max(...gaps) - Math.min(...gaps), `${path} gaps ${gaps}`).toBeLessThanOrEqual(1);
        // Horizontal at every width: all nodes on one line.
        expect(Math.max(...geo.ys) - Math.min(...geo.ys)).toBeLessThanOrEqual(1);
        // No two labels overlap.
        for (let i = 0; i < 7; i++)
          for (let j = i + 1; j < 7; j++) {
            const [a, b] = [geo.labels[i], geo.labels[j]];
            const overlap = a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.t < b.b - 0.5 && b.t < a.b - 0.5;
            expect(overlap, `${path} labels ${i}/${j}`).toBe(false);
          }
      }
    });
  }

  test('hero shows its final state immediately under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(EN);
    const state = await page.evaluate(() => {
      const nodes = [...document.querySelectorAll<HTMLElement>('[data-ownership="hero"] li')];
      const rail = getComputedStyle(document.querySelector('[data-ownership="hero"] .own__list')!, '::before');
      return {
        opacities: nodes.map((n) => getComputedStyle(n).opacity),
        rail: rail.transform,
        running: document
          .getAnimations()
          // The global reduced-motion rule leaves 0.01ms transitions; anything
          // longer than 1ms in the hero would be real motion.
          .filter((a) => a.playState === 'running' && Number(a.effect?.getTiming().duration ?? 0) > 1)
          .filter((a) => {
            const t = (a.effect as KeyframeEffect | null)?.target as Element | null;
            return !!t?.closest('[data-hero]');
          })
          .map((a) => `${(a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty ?? 'waapi'}`),
      };
    });
    expect(state.opacities).toEqual(Array(7).fill('1'));
    expect(['none', 'matrix(1, 0, 0, 1, 0, 0)']).toContain(state.rail);
    expect(state.running).toEqual([]);
  });

  test('hero animates on first load and not when coming back within the session', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(EN, { waitUntil: 'commit' });
    await page.waitForSelector('[data-hero-name]');
    const heroAnimations = () =>
      page.evaluate(
        () =>
          document.getAnimations().filter((a) => {
            const t = (a.effect as KeyframeEffect | null)?.target as Element | null;
            // The intro plays once; the travelling token (own-loop-*) never stops.
            const loop = (a as CSSAnimation).animationName?.startsWith('own-loop');
            return !loop && !!t?.closest('[data-hero]');
          }).length,
      );
    expect(await heroAnimations()).toBeGreaterThan(0);
    await page.waitForTimeout(2600);
    // Client-side navigation away and back (View Transitions): no replay.
    await page.getByRole('link', { name: /español/i }).click();
    await expect(page).toHaveURL(/\/Portfolio\/es\/$/);
    await page.getByRole('link', { name: /english/i }).click();
    await expect(page).toHaveURL(/\/Portfolio\/$/);
    await expect(page.locator('[data-hero-name]')).toBeVisible();
    expect(await heroAnimations()).toBe(0);
  });
});

test.describe('home: product worlds', () => {
  test('worlds sit under the Personal projects h2 with h3 headings and the right links', async ({ page }) => {
    for (const c of [
      { path: EN, prefix: '/Portfolio/', more: 'Read the case study', site: 'Visit the website', tab: '(opens in a new tab)', heading: 'Personal projects', intro: 'Two products I built on my own, from the first idea to a working product.', mail: 'Request a trial or Pro version (email)', disclaimer: 'Not therapy or an emergency service.', pills: ['Closed beta', 'Trial & Pro on request'] },
      { path: ES, prefix: '/Portfolio/es/', more: 'Leer el case study', site: 'Visitar el sitio', tab: '(se abre en una pestaña nueva)', heading: 'Proyectos personales', intro: 'Dos productos que construí por mi cuenta, desde la primera idea hasta un producto que funciona.', mail: 'Pedir la versión de prueba o Pro (correo)', disclaimer: 'No es terapia ni un servicio de emergencia.', pills: ['Beta cerrada', 'Prueba y Pro a pedido'] },
    ]) {
      await page.goto(c.path);
      await expect(page.locator('#work-heading')).toHaveText(c.heading);
      await expect(page.locator('#projects')).toContainText(c.intro);
      for (const [i, slug] of (['eight', 'sebox'] as const).entries()) {
        const world = page.locator(`[data-world="${slug}"]`);
        await expect(world).toHaveCount(1);
        await expect(world).toHaveAttribute('data-variant', 'home');
        const h3 = world.locator('h3');
        await expect(h3).toHaveCount(1);
        await expect(h3).toContainText(slug === 'eight' ? 'Eight' : 'SeBox');
        expect(await h3.evaluate((el) => getComputedStyle(el).viewTransitionName)).toContain(`project-${slug}`);
        await expect(world.locator('.status')).toHaveText(c.pills[i]);
        await expect(world.locator('[data-fact]')).toHaveCount(3);
        const more = world.locator(`a[href="${c.prefix}work/${slug}/"]`);
        await expect(more).toHaveCount(1);
        await expect(more).toContainText(c.more);
        const site = world.locator(`a[href="https://carlosnoguez.github.io/${slug}-web/"]`);
        await expect(site).toHaveCount(1);
        await expect(site).toHaveAttribute('target', '_blank');
        await expect(site).toHaveAttribute('rel', 'noopener noreferrer');
        await expect(site).toHaveAccessibleName(new RegExp(`^${c.site}.*${c.tab.replace(/[()]/g, '\\$&')}$`));
        // Real product images with meaningful alt text.
        const imgs = world.locator('img[alt]:not([alt=""])');
        expect(await imgs.count()).toBeGreaterThanOrEqual(slug === 'eight' ? 2 : 1);
      }
      await expect(page.locator('[data-world="eight"]')).toContainText(c.disclaimer);
      const mail = page.locator('[data-world="sebox"] a[href^="mailto:"]');
      await expect(mail).toHaveCount(1);
      await expect(mail).toHaveAccessibleName(c.mail);
      // Product headings are h3 under the section h2; one h1 on the page.
      const levels = await page.locator('h1, h2, h3').evaluateAll((els) => els.map((e) => e.tagName));
      expect(levels.filter((l) => l === 'H1')).toHaveLength(1);
    }
  });

  test('SeBox Lock/Unlock is a radio group: arrows move and select, glow follows', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(EN);
    const world = page.locator('[data-world="sebox"]');
    const lock = world.getByRole('radio', { name: 'Lock', exact: true });
    const unlock = world.getByRole('radio', { name: 'Unlock', exact: true });
    const note = world.locator('[data-switch-note]');
    await expect(world.getByRole('radiogroup', { name: 'Try the two SeBox states' })).toBeVisible();
    // Starts unlocked, like the screenshot's badge; only the checked radio is tabbable.
    await expect(world).toHaveAttribute('data-state', 'unlocked');
    await expect(unlock).toHaveAttribute('aria-checked', 'true');
    await expect(lock).toHaveAttribute('aria-checked', 'false');
    await expect(unlock).toHaveAttribute('tabindex', '0');
    await expect(lock).toHaveAttribute('tabindex', '-1');
    await expect(note).toHaveText('Unlocked: what the program left is reviewed and the bad part discarded. Then the network comes back.');
    await expect(note).toHaveAttribute('aria-live', 'polite');
    const glow = () => world.locator('[data-glow]').evaluate((el) => Number(getComputedStyle(el).opacity));
    const dim = await glow();
    // At rest the stage is only gently dimmed.
    expect(dim).toBeGreaterThanOrEqual(0.6);

    // Tab lands on the checked radio; ArrowLeft moves to Lock and selects it.
    await world.getByRole('link').last().focus();
    await page.keyboard.press('Tab');
    await expect(unlock).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(lock).toBeFocused();
    await expect(world).toHaveAttribute('data-state', 'locked');
    await expect(lock).toHaveAttribute('aria-checked', 'true');
    await expect(unlock).toHaveAttribute('aria-checked', 'false');
    await expect(lock).toHaveAttribute('tabindex', '0');
    await expect(note).toHaveText('Locked: the network is cut while you test. Whatever tries to get out bounces.');
    await expect.poll(glow).toBeGreaterThan(dim);

    await page.keyboard.press('ArrowRight');
    await expect(unlock).toBeFocused();
    await expect(world).toHaveAttribute('data-state', 'unlocked');
    await page.keyboard.press('ArrowDown');
    await expect(world).toHaveAttribute('data-state', 'locked');
    await unlock.click();
    await expect(world).toHaveAttribute('data-state', 'unlocked');
    await expect(world).toContainText('Reduces risk, doesn’t remove it.');

    await page.goto(ES);
    const es = page.locator('[data-world="sebox"]');
    await es.getByRole('radio', { name: 'Bloquear', exact: true }).click();
    await expect(es.locator('[data-switch-note]')).toHaveText('Bloqueado: la red queda cortada mientras probás. Lo que intenta salir, rebota.');
    await expect(es).toContainText('Reduce el riesgo, no lo elimina.');
  });

  test('SeBox radios ignore arrows with a modifier key', async ({ page }) => {
    await page.goto(EN);
    const world = page.locator('[data-world="sebox"]');
    const unlock = world.getByRole('radio', { name: 'Unlock', exact: true });
    await unlock.focus();
    for (const combo of ['Alt+ArrowLeft', 'Control+ArrowLeft', 'Meta+ArrowLeft']) {
      await page.keyboard.press(combo);
      await expect(world, combo).toHaveAttribute('data-state', 'unlocked');
    }
  });

  test('Eight phones move with scroll, and stay put under reduced motion', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const phoneY = () =>
      page.locator('[data-world="eight"] [data-depth]').evaluateAll((els) => els.map((e) => getComputedStyle(e).transform));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(EN);
    await page.locator('[data-world="eight"]').scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(300);
    const moving = await phoneY();
    expect(moving.some((t) => t !== 'none' && t !== 'matrix(1, 0, 0, 1, 0, 0)')).toBe(true);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(EN);
    await page.locator('[data-world="eight"]').scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(300);
    const still = await phoneY();
    expect(still.every((t) => t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)')).toBe(true);
  });
});

test.describe('home: experience', () => {
  test('experience rows expand via keyboard', async ({ page }) => {
    await page.goto(EN);
    const rows = page.locator('#experience details');
    await expect(rows).toHaveCount(8);
    const first = rows.first();
    await expect(first).not.toHaveAttribute('open', '');
    await expect(first.locator('summary')).toContainText('Clarika');
    await expect(first.locator('summary')).toContainText('Feb 2026 – Present');
    await first.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(first).toHaveAttribute('open', '');
    await expect(first.getByRole('heading', { name: /Leiton/ })).toBeVisible();
    await page.keyboard.press('Space');
    await expect(first).not.toHaveAttribute('open', '');
    await expect(rows.last().locator('summary')).toContainText('UnoExpress');
    await expect(rows.last().locator('summary')).toContainText('Freelance');

    await page.goto(ES);
    await expect(page.locator('#experience details').first().locator('summary')).toContainText(
      'feb 2026 – actualidad',
    );
  });
});

test.describe('home: contact', () => {
  test('contact has email/linkedin/github/cv and no tel:', async ({ page }) => {
    for (const path of [EN, ES]) {
      await page.goto(path);
      const contact = page.locator('section#contact');
      await expect(contact).toHaveCount(1);
      await expect(contact.locator('a[href="mailto:carlosrnoguez@gmail.com"]')).toHaveCount(1);
      await expect(contact.locator('a[href="https://www.linkedin.com/in/carlos-noguez/"]')).toHaveCount(1);
      await expect(contact.locator('a[href="https://github.com/CarlosNoguez"]')).toHaveCount(1);
      await expect(contact.locator('a[href="/Portfolio/Carlos_Noguez_Resume_2026.pdf"]')).toHaveCount(1);
      await expect(contact).toContainText('Córdoba, Argentina');
      // The portrait lives in the hero now.
      await expect(contact.locator('img')).toHaveCount(0);
      await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
      // The home footer is slim: copyright only, no repeated contact links.
      const footer = page.locator('footer');
      await expect(footer).toContainText('© 2026 Carlos Noguez');
      await expect(footer.locator('a')).toHaveCount(0);
    }
  });
});

test.describe('home: quality', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`axe: no serious/critical violations (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      for (const path of [EN, ES]) {
        await page.goto(path);
        // Open every experience row so their content is checked too.
        await page.locator('#experience summary').evaluateAll((els) =>
          els.forEach((s) => s.parentElement?.setAttribute('open', '')),
        );
        const results = await new AxeBuilder({ page }).analyze();
        const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        expect(
          bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
          `${path} ${theme}`,
        ).toEqual([]);
      }
    });
  }

  test('no horizontal scroll at 320 in EN/ES, light/dark, rows open', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      for (const path of [EN, ES]) {
        await page.goto(path);
        expect(await noHorizontalScroll(page), `${path} ${theme}`).toBe(true);
        await page.locator('#experience summary').evaluateAll((els) =>
          els.forEach((s) => s.parentElement?.setAttribute('open', '')),
        );
        expect(await noHorizontalScroll(page), `${path} ${theme} open`).toBe(true);
      }
    }
  });

  test('theme toggle icon does not animate on load in dark', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' });
    await page.goto(EN);
    const icon = page.locator('[data-theme-toggle] .theme-toggle__half').first();
    const state = await icon.evaluate((el) => ({
      animations: el.getAnimations().length,
      transform: getComputedStyle(el).transform,
    }));
    expect(state.animations).toBe(0);
    // rotate(180deg) => matrix(-1, 0, 0, -1, 0, 0) (allow -0 / float noise)
    expect(state.transform).toMatch(/^matrix\(-1, [-0-9.e]+, [-0-9.e]+, -1, 0, 0\)$/);
    await expect(page.locator('[data-theme-toggle]')).not.toHaveAttribute('title', /.*/);
  });
});

test.describe('home: without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('hero, experience and worlds render their final state', async ({ page }) => {
    await page.goto(EN);
    await expect(page.locator('[data-hero-name]')).toBeVisible();
    const opacities = await page
      .locator('[data-ownership="hero"] li')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
    expect(opacities).toEqual(Array(7).fill('1'));

    const row = page.locator('#experience details').nth(1);
    await row.locator('summary').click();
    await expect(row).toHaveAttribute('open', '');
    await expect(row.getByText('Took features from planning')).toBeVisible();

    // Worlds: images and copy render; SeBox shows the static Locked state.
    const sebox = page.locator('[data-world="sebox"]');
    await expect(page.locator('[data-world="eight"] img').first()).toBeVisible();
    await expect(sebox.locator('img[alt]').last()).toBeVisible();
    await expect(sebox.locator('[role="radiogroup"]')).toBeHidden();
    await expect(sebox.getByText('Locked: the network is cut while you test. Whatever tries to get out bounces.')).toBeVisible();
    await expect(sebox.getByText('Unlocked: whatever the program left', { exact: false })).toBeHidden();
  });
});
