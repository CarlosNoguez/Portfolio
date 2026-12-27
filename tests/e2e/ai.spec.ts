import { test, expect, type Page } from '@playwright/test';
const EN = '/Portfolio/';
const ai = (page: Page) => page.locator('section#ai');

test('five stages in both languages, before How I work', async ({ page }) => {
  for (const [path, heading, labels] of [
    [EN, 'How I build with AI', ['Spec', 'Agents', 'Review', 'Tests', 'Release']],
    ['/Portfolio/es/', 'Cómo construyo con IA', ['Spec', 'Agentes', 'Revisión', 'Tests', 'Release']],
  ] as const) {
    await page.goto(path);
    await expect(ai(page).getByRole('heading', { level: 2 })).toHaveText(heading);
    await expect(ai(page).getByRole('tab')).toHaveText([...labels]);
    expect(await page.evaluate(() =>
      !!(document.querySelector('#ai')!.compareDocumentPosition(document.querySelector('#how-i-work')!) & 4))).toBe(true);
  }
});

test('tabs work with mouse and arrows', async ({ page }) => {
  await page.goto(EN);
  const tabs = ai(page).getByRole('tab');
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(2).click();
  await expect(ai(page).getByRole('tabpanel')).toHaveCount(1);
  await expect(ai(page).getByRole('tabpanel')).toContainText('Nothing passes unreviewed');
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(3)).toBeFocused();
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
});

test('loops while on screen, with no replay button, and choosing a stage does not stop it', async ({ page }) => {
  await page.goto(EN);
  const states = () =>
    ai(page).locator('[data-token]').evaluateAll((els) =>
      els.flatMap((e) => e.getAnimations().map((a) => `${a.playState} ${a.effect!.getTiming().iterations}`)));
  expect(new Set(await states())).toEqual(new Set(['paused Infinity']));
  await ai(page).getByRole('tablist').scrollIntoViewIfNeeded();
  await expect.poll(async () => new Set(await states())).toEqual(new Set(['running Infinity']));
  await expect(ai(page).getByRole('button')).toHaveCount(0);
  await ai(page).getByRole('tab').nth(4).click();
  await expect(ai(page).getByRole('tabpanel')).toContainText('It ships in small releases');
  expect(new Set(await states())).toEqual(new Set(['running Infinity']));
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(async () => new Set(await states())).toEqual(new Set(['paused Infinity']));
});

test('still works after leaving and coming back', async ({ page }) => {
  await page.goto(EN);
  await page.locator('.eight-cta').click();
  await page.locator('.case-back a').click();
  await expect(page).toHaveURL(/\/Portfolio\/$/);
  await ai(page).getByRole('tab').nth(1).click();
  await page.keyboard.press('ArrowRight');
  await expect(ai(page).getByRole('tab').nth(2)).toHaveAttribute('aria-selected', 'true');
});

test('reduced motion never plays', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(EN);
  await ai(page).getByRole('tablist').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await expect(ai(page)).not.toHaveAttribute('data-playing', '');
  expect(await ai(page).locator('[data-token]').evaluateAll((e) => e.flatMap((x) => x.getAnimations()).length)).toBe(0);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('every stage is readable', async ({ page }) => {
    await page.goto(EN);
    for (const t of ['I define what gets built', 'Each agent gets a closed brief', 'Nothing passes unreviewed', 'The tests don’t negotiate', 'It ships in small releases'])
      await expect(ai(page).getByText(t)).toBeVisible();
  });
});

test('hero and stack say how AI is used', async ({ page }) => {
  await page.goto(EN);
  await expect(page.locator('[data-hero]')).toContainText('I orchestrate AI agents to build and review.');
  const second = page.locator('.stack__layer').nth(1);
  await expect(second.locator('dt')).toHaveText('AI agent orchestration');
  await expect(second).toContainText('Multi-agent workflows');
  await page.goto('/Portfolio/es/');
  await expect(page.locator('[data-hero]')).toContainText('Orquesto agentes de IA para construir y revisar.');
  await expect(page.locator('.stack__layer').nth(1).locator('dt')).toHaveText('Orquestación de agentes de IA');
});

test('the section speaks about how he works, not about one product', async ({ page }) => {
  await page.goto(EN);
  await expect(ai(page)).toContainText('how I work every day');
  await expect(ai(page)).not.toContainText(/portfolio|eight|sebox/i);
});

test('SeBox case study: real malware is part of the testing, not pending', async ({ page }) => {
  for (const [path, yes, no] of [
    ['/Portfolio/work/sebox/', 'Real malware:', 'Real malware samples in an isolated VM'],
    ['/Portfolio/es/work/sebox/', 'Malware real:', 'Muestras de malware real en una VM aislada'],
  ] as const) {
    await page.goto(path);
    await expect(page.locator('.case-body')).toContainText(yes);
    await expect(page.locator('.case-body')).not.toContainText(no);
  }
});

test('plays on a 320px phone too', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/Portfolio/es/');
  await ai(page).getByRole('tablist').evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await expect(ai(page)).toHaveAttribute('data-playing', '');
});
