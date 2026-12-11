import { test, expect } from '@playwright/test';
import { experience } from '../../src/data/experience';
import { home } from '../../src/i18n/home';

test.describe('content data', () => {
  test('experience en/es have same length and same companies order', () => {
    expect(experience.en.length).toBeGreaterThan(0);
    expect(experience.es.length).toBe(experience.en.length);
    expect(experience.es.map((e) => e.company)).toEqual(experience.en.map((e) => e.company));
  });

  test('first item is Clarika', () => {
    expect(experience.en[0].company).toBe('Clarika');
    expect(experience.es[0].company).toBe('Clarika');
  });

  test('UnoExpress is freelance with no dates', () => {
    for (const lang of ['en', 'es'] as const) {
      const uno = experience[lang].find((e) => e.company === 'UnoExpress');
      expect(uno).toBeDefined();
      expect(uno!.kind).toBe('freelance');
      expect(uno!.start).toBeNull();
      expect(uno!.end).toBeNull();
    }
  });

  test('every stack item is non-empty', () => {
    for (const lang of ['en', 'es'] as const) {
      for (const item of experience[lang]) {
        expect(item.stack.length).toBeGreaterThan(0);
        for (const s of item.stack) expect(s.trim()).not.toBe('');
      }
      for (const layer of home[lang].stack) {
        expect(layer.layer.trim()).not.toBe('');
        expect(layer.items.length).toBeGreaterThan(0);
        for (const s of layer.items) expect(s.trim()).not.toBe('');
      }
    }
  });

  test('jobs are ordered newest first', () => {
    const jobs = experience.en.filter((e) => e.kind === 'job');
    const key = (e: (typeof jobs)[number]) => `${e.start}|${e.end ?? '9999-99'}`;
    const sorted = [...jobs].sort((a, b) => (key(a) < key(b) ? 1 : -1));
    expect(jobs.map((e) => e.company)).toEqual(sorted.map((e) => e.company));
  });

  test('home en/es have identical keys and matching list lengths', () => {
    expect(Object.keys(home.es).sort()).toEqual(Object.keys(home.en).sort());
    expect(Object.keys(home.es.ownershipLabels).sort()).toEqual(Object.keys(home.en.ownershipLabels).sort());
    expect(home.en.howIWork).toHaveLength(4);
    expect(home.es.howIWork).toHaveLength(4);
    expect(home.es.stack.length).toBe(home.en.stack.length);
  });
});
